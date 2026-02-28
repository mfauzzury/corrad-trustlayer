import type { NextFunction, Request, Response } from "express";
import { Counter, Gauge, Histogram, Registry, collectDefaultMetrics } from "prom-client";

const register = new Registry();
collectDefaultMetrics({ register });

const requestCount = new Counter({
  name: "api_http_requests_total",
  help: "Total number of HTTP requests",
  labelNames: ["method", "route", "status_code"],
  registers: [register],
});

const requestDuration = new Histogram({
  name: "api_http_request_duration_seconds",
  help: "Duration of HTTP requests in seconds",
  labelNames: ["method", "route", "status_code"],
  buckets: [0.005, 0.01, 0.025, 0.05, 0.1, 0.25, 0.5, 1, 2, 5],
  registers: [register],
});

const inflightRequests = new Gauge({
  name: "api_http_inflight_requests",
  help: "Active in-flight HTTP requests",
  registers: [register],
});

export function metricsMiddleware(req: Request, res: Response, next: NextFunction) {
  const started = process.hrtime.bigint();
  inflightRequests.inc();

  res.on("finish", () => {
    inflightRequests.dec();

    const durationSeconds = Number(process.hrtime.bigint() - started) / 1_000_000_000;
    const route = req.route?.path ?? req.path;
    const labels = {
      method: req.method,
      route,
      status_code: String(res.statusCode),
    };

    requestCount.inc(labels);
    requestDuration.observe(labels, durationSeconds);
  });

  next();
}

export async function metricsHandler(_req: Request, res: Response) {
  res.set("Content-Type", register.contentType);
  res.send(await register.metrics());
}
