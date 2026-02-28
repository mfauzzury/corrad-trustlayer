import { Router } from "express";
import { z } from "zod";

import { env } from "../config/env.js";
import { sendOk } from "../utils/responses.js";

const monitoringQuerySchema = z.object({
  window: z.enum(["15m", "1h", "6h", "24h"]).default("15m"),
  step: z.enum(["15s", "30s", "60s", "300s"]).default("30s"),
});

type MonitoringWindow = z.infer<typeof monitoringQuerySchema>["window"];
type MonitoringStep = z.infer<typeof monitoringQuerySchema>["step"];
type SummaryKey =
  | "gatewayRps"
  | "gatewayErrorPct"
  | "gatewayP95Ms"
  | "gateway401Rps"
  | "gateway403Rps"
  | "gateway429Rps"
  | "apiRps"
  | "apiErrorPct"
  | "apiP95Ms";

type MonitoringWarning = {
  metric: SummaryKey;
  message: string;
};

type MonitoringPoint = {
  ts: string;
  value: number | null;
};

type OverviewPayload = {
  summary: Record<SummaryKey, number | null>;
  series: Record<SummaryKey, MonitoringPoint[]>;
  meta: {
    window: MonitoringWindow;
    step: MonitoringStep;
    generatedAt: string;
    source: string;
  };
  warnings: MonitoringWarning[];
};

type CacheEntry = {
  expiresAt: number;
  payload: OverviewPayload;
};

type PromSuccess<T> = {
  status: "success";
  data: T;
};

type PromError = {
  status: "error";
  errorType?: string;
  error?: string;
};

type PromInstantData =
  | {
      resultType: "vector";
      result: Array<{ value: [number, string] }>;
    }
  | {
      resultType: "scalar";
      result: [number, string];
    };

type PromRangeData = {
  resultType: "matrix";
  result: Array<{ values: Array<[number, string]> }>;
};

const WINDOW_SECONDS: Record<MonitoringWindow, number> = {
  "15m": 15 * 60,
  "1h": 60 * 60,
  "6h": 6 * 60 * 60,
  "24h": 24 * 60 * 60,
};

const cache = new Map<string, CacheEntry>();
const CACHE_TTL_MS = 12000;

const INSTANT_QUERIES: Record<SummaryKey, string> = {
  gatewayRps: "sum(rate(apisix_http_status[5m]))",
  gatewayErrorPct:
    '100 * sum(rate(apisix_http_status{code=~"5.."}[5m])) / clamp_min(sum(rate(apisix_http_status[5m])), 1)',
  gatewayP95Ms: "1000 * histogram_quantile(0.95, sum(rate(apisix_http_latency_bucket[5m])) by (le))",
  gateway401Rps: 'sum(rate(apisix_http_status{code="401"}[5m]))',
  gateway403Rps: 'sum(rate(apisix_http_status{code="403"}[5m]))',
  gateway429Rps: 'sum(rate(apisix_http_status{code="429"}[5m]))',
  apiRps: "sum(rate(api_http_requests_total[5m]))",
  apiErrorPct:
    '100 * sum(rate(api_http_requests_total{status_code=~"5.."}[5m])) / clamp_min(sum(rate(api_http_requests_total[5m])), 1)',
  apiP95Ms:
    "1000 * histogram_quantile(0.95, sum(rate(api_http_request_duration_seconds_bucket[5m])) by (le))",
};

const RANGE_QUERIES: Record<SummaryKey, string> = { ...INSTANT_QUERIES };

async function fetchPrometheus<T>(path: string, params: Record<string, string>): Promise<T> {
  const baseUrl = env.prometheusUrl.endsWith("/") ? env.prometheusUrl.slice(0, -1) : env.prometheusUrl;
  const qs = new URLSearchParams(params);
  const url = `${baseUrl}${path}?${qs.toString()}`;

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 10_000);

  let response: Response;
  try {
    response = await fetch(url, { signal: controller.signal });
  } catch (error) {
    if (error instanceof Error && error.name === "AbortError") {
      throw new Error("Prometheus request timeout after 10s");
    }
    throw error;
  } finally {
    clearTimeout(timeoutId);
  }

  if (!response.ok) {
    throw new Error(`Prometheus HTTP ${response.status}`);
  }

  const payload = (await response.json()) as PromSuccess<T> | PromError;
  if (payload.status !== "success") {
    throw new Error(payload.error || payload.errorType || "Prometheus query failed");
  }

  return payload.data;
}

function parsePromValue(rawValue: string): number | null {
  const value = Number.parseFloat(rawValue);
  if (!Number.isFinite(value)) {
    console.warn("[monitoring] Non-finite metric value received", { rawValue });
    return null;
  }
  return value;
}

function toIsoSeconds(timestamp: number): string {
  return new Date(timestamp * 1000).toISOString();
}

function getCached(key: string): OverviewPayload | null {
  const found = cache.get(key);
  if (!found) return null;
  if (Date.now() > found.expiresAt) {
    cache.delete(key);
    return null;
  }
  return found.payload;
}

function setCache(key: string, payload: OverviewPayload) {
  cache.set(key, {
    expiresAt: Date.now() + CACHE_TTL_MS,
    payload,
  });
}

export const monitoringRouter = Router();

monitoringRouter.get("/overview", async (req, res) => {
  const query = monitoringQuerySchema.parse(req.query);
  const cacheKey = `${query.window}:${query.step}`;

  const cached = getCached(cacheKey);
  if (cached) {
    return sendOk(res, cached, { cached: true });
  }

  const nowSeconds = Math.floor(Date.now() / 1000);
  const start = nowSeconds - WINDOW_SECONDS[query.window];
  const warnings: MonitoringWarning[] = [];

  const summary = {
    gatewayRps: null,
    gatewayErrorPct: null,
    gatewayP95Ms: null,
    gateway401Rps: null,
    gateway403Rps: null,
    gateway429Rps: null,
    apiRps: null,
    apiErrorPct: null,
    apiP95Ms: null,
  } as Record<SummaryKey, number | null>;

  const series = {
    gatewayRps: [],
    gatewayErrorPct: [],
    gatewayP95Ms: [],
    gateway401Rps: [],
    gateway403Rps: [],
    gateway429Rps: [],
    apiRps: [],
    apiErrorPct: [],
    apiP95Ms: [],
  } as Record<SummaryKey, MonitoringPoint[]>;

  for (const [key, promQuery] of Object.entries(INSTANT_QUERIES) as Array<[SummaryKey, string]>) {
    try {
      const data = await fetchPrometheus<PromInstantData>("/api/v1/query", {
        query: promQuery,
        time: String(nowSeconds),
      });

      if (data.resultType === "vector") {
        const first = data.result[0];
        summary[key] = first?.value ? parsePromValue(first.value[1]) : null;
      } else {
        summary[key] = parsePromValue(data.result[1]);
      }
    } catch (error) {
      warnings.push({
        metric: key,
        message: error instanceof Error ? error.message : "Query failed",
      });
    }
  }

  for (const [key, promQuery] of Object.entries(RANGE_QUERIES) as Array<[SummaryKey, string]>) {
    try {
      const data = await fetchPrometheus<PromRangeData>("/api/v1/query_range", {
        query: promQuery,
        start: String(start),
        end: String(nowSeconds),
        step: query.step,
      });

      const first = data.result[0];
      series[key] = (first?.values ?? []).map(([ts, raw]) => ({
        ts: toIsoSeconds(ts),
        value: parsePromValue(raw),
      }));
    } catch (error) {
      warnings.push({
        metric: key,
        message: error instanceof Error ? error.message : "Query range failed",
      });
    }
  }

  const payload: OverviewPayload = {
    summary,
    series,
    warnings,
    meta: {
      window: query.window,
      step: query.step,
      generatedAt: new Date().toISOString(),
      source: env.prometheusUrl,
    },
  };

  setCache(cacheKey, payload);
  return sendOk(res, payload, { cached: false });
});
