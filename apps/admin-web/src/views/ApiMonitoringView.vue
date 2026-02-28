<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from "vue";
import { useRouter } from "vue-router";
import { Activity, AlertTriangle, RefreshCw } from "lucide-vue-next";

import AdminLayout from "@/layouts/AdminLayout.vue";
import { fetchMonitoringOverview } from "@/api/cms";
import type {
  MonitoringMetricKey,
  MonitoringOverviewResponse,
  MonitoringSeriesPoint,
  MonitoringStep,
  MonitoringWindow,
} from "@/types";

type MetricDef = {
  key: MonitoringMetricKey;
  label: string;
  unit: "rps" | "percent" | "ms";
  scope: "Gateway" | "API";
};

const METRICS: MetricDef[] = [
  { key: "gatewayRps", label: "Gateway Request Rate", unit: "rps", scope: "Gateway" },
  { key: "gatewayErrorPct", label: "Gateway Error Rate", unit: "percent", scope: "Gateway" },
  { key: "gatewayP95Ms", label: "Gateway p95 Latency", unit: "ms", scope: "Gateway" },
  { key: "apiRps", label: "API Request Rate", unit: "rps", scope: "API" },
  { key: "apiErrorPct", label: "API Error Rate", unit: "percent", scope: "API" },
  { key: "apiP95Ms", label: "API p95 Latency", unit: "ms", scope: "API" },
];

const SECURITY_METRICS: MetricDef[] = [
  { key: "gateway401Rps", label: "401 Unauthorized RPS", unit: "rps", scope: "Gateway" },
  { key: "gateway403Rps", label: "403 Forbidden RPS", unit: "rps", scope: "Gateway" },
  { key: "gateway429Rps", label: "429 Rate-Limited RPS", unit: "rps", scope: "Gateway" },
];

const windowOptions: MonitoringWindow[] = ["15m", "1h", "6h", "24h"];
const stepOptions: MonitoringStep[] = ["15s", "30s", "60s", "300s"];
const router = useRouter();

const selectedWindow = ref<MonitoringWindow>("15m");
const selectedStep = ref<MonitoringStep>("30s");
const overview = ref<MonitoringOverviewResponse | null>(null);
const error = ref("");
const loading = ref(true);
const refreshing = ref(false);
const lastUpdatedAt = ref("");

let refreshTimer: number | null = null;
let inFlight = false;

const warningCount = computed(() => overview.value?.warnings.length ?? 0);

function formatValue(value: number | null, unit: MetricDef["unit"]) {
  if (value === null || Number.isNaN(value)) return "N/A";
  if (unit === "percent") return `${value.toFixed(2)}%`;
  if (unit === "ms") return `${Math.round(value)} ms`;
  return value.toFixed(2);
}

function latestValue(points: MonitoringSeriesPoint[]) {
  for (let i = points.length - 1; i >= 0; i -= 1) {
    if (points[i].value !== null) return points[i].value;
  }
  return null;
}

function buildLinePath(points: MonitoringSeriesPoint[]) {
  if (points.length === 0) return "";
  const plotted = points
    .map((point, idx) => ({ idx, value: point.value }))
    .filter((point): point is { idx: number; value: number } => point.value !== null);
  if (plotted.length === 0) return "";

  const values = plotted.map((point) => point.value);
  const min = Math.min(...values);
  const max = Math.max(...values);
  const range = max - min || 1;
  const width = 100;
  const height = 100;
  const total = points.length - 1 || 1;

  return plotted
    .map((point, index) => {
      const x = (point.idx / total) * width;
      const y = height - ((point.value - min) / range) * height;
      if (!Number.isFinite(x) || !Number.isFinite(y)) return "";
      return `${index === 0 ? "M" : "L"}${x.toFixed(2)} ${y.toFixed(2)}`;
    })
    .filter(Boolean)
    .join(" ");
}

async function loadOverview() {
  if (inFlight) return;
  inFlight = true;

  if (!overview.value) {
    loading.value = true;
  } else {
    refreshing.value = true;
  }

  try {
    const response = await fetchMonitoringOverview(selectedWindow.value, selectedStep.value);
    overview.value = response.data;
    error.value = "";
    lastUpdatedAt.value = new Date().toISOString();
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to load monitoring data";
    error.value = message;
    if (message === "Authentication required") {
      router.push("/login");
    }
  } finally {
    loading.value = false;
    refreshing.value = false;
    inFlight = false;
  }
}

watch([selectedWindow, selectedStep], () => {
  void loadOverview();
});

onMounted(() => {
  void loadOverview();
  refreshTimer = window.setInterval(() => {
    void loadOverview();
  }, 15000);
});

onBeforeUnmount(() => {
  if (refreshTimer !== null) {
    window.clearInterval(refreshTimer);
    refreshTimer = null;
  }
});
</script>

<template>
  <AdminLayout>
    <div class="mx-auto max-w-7xl space-y-4">
      <div class="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
        <div class="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div>
            <div class="flex items-center gap-2">
              <Activity class="h-5 w-5 text-[var(--accent-600)]" />
              <h1 class="page-title">API Monitoring</h1>
            </div>
            <p class="mt-1 text-sm text-slate-500">
              Gateway + API metrics sourced from Prometheus and rendered natively in Corrad.
            </p>
            <p v-if="overview" class="mt-0.5 text-xs text-slate-400">
              Source: {{ overview.meta.source }} | Last generated: {{ new Date(overview.meta.generatedAt).toLocaleString() }}
            </p>
          </div>
          <div class="flex flex-wrap items-center gap-2">
            <select
              v-model="selectedWindow"
              class="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 outline-none ring-[var(--accent-ring)] focus:ring-2"
            >
              <option v-for="option in windowOptions" :key="option" :value="option">{{ option }}</option>
            </select>
            <select
              v-model="selectedStep"
              class="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 outline-none ring-[var(--accent-ring)] focus:ring-2"
            >
              <option v-for="option in stepOptions" :key="option" :value="option">{{ option }}</option>
            </select>
            <button
              class="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
              :disabled="refreshing"
              @click="loadOverview"
            >
              <RefreshCw class="h-4 w-4" :class="refreshing ? 'animate-spin' : ''" />
              Refresh
            </button>
          </div>
        </div>
        <p v-if="lastUpdatedAt" class="mt-2 text-xs text-slate-400">
          Updated: {{ new Date(lastUpdatedAt).toLocaleString() }} (auto-refresh every 15s)
        </p>
      </div>

      <div
        v-if="warningCount > 0"
        class="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800 shadow-sm"
      >
        <div class="flex items-start gap-2">
          <AlertTriangle class="mt-0.5 h-4 w-4 shrink-0" />
          <div>
            <p class="font-medium">Partial metrics available ({{ warningCount }} warning{{ warningCount > 1 ? "s" : "" }})</p>
            <ul class="mt-1 list-disc pl-4 text-xs">
              <li v-for="(warning, idx) in overview?.warnings || []" :key="`${warning.metric}:${idx}`">
                {{ warning.metric }}: {{ warning.message }}
              </li>
            </ul>
          </div>
        </div>
      </div>

      <div v-if="loading" class="rounded-lg border border-slate-200 bg-white p-8 text-center text-sm text-slate-500 shadow-sm">
        Loading monitoring data...
      </div>

      <div v-else-if="error && !overview" class="rounded-lg border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700 shadow-sm">
        {{ error }}
      </div>

      <template v-else-if="overview">
        <div class="grid gap-3 md:grid-cols-3">
          <article v-for="metric in METRICS" :key="metric.key" class="rounded-lg border border-slate-200 bg-white p-3 shadow-sm">
            <p class="text-xs font-semibold uppercase tracking-wide text-slate-500">{{ metric.scope }}</p>
            <p class="mt-1 text-sm font-medium text-slate-700">{{ metric.label }}</p>
            <p class="mt-2 text-2xl font-semibold text-slate-900">
              {{ formatValue(overview.summary[metric.key], metric.unit) }}
              <span v-if="metric.unit === 'rps'" class="text-sm font-normal text-slate-500">rps</span>
            </p>
          </article>
        </div>

        <div class="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
          <h2 class="text-sm font-semibold text-slate-800">Gateway Security Signals</h2>
          <p class="mt-1 text-xs text-slate-500">
            Track auth denials and rate-limit pressure to detect abuse or policy misconfiguration.
          </p>
          <div class="mt-3 grid gap-3 md:grid-cols-3">
            <article
              v-for="metric in SECURITY_METRICS"
              :key="`sec-${metric.key}`"
              class="rounded-lg border border-slate-200 bg-slate-50 p-3"
            >
              <p class="text-xs font-medium text-slate-500">{{ metric.label }}</p>
              <p class="mt-1 text-2xl font-semibold text-slate-900">
                {{ formatValue(overview.summary[metric.key], metric.unit) }}
                <span class="text-sm font-normal text-slate-500">rps</span>
              </p>
            </article>
          </div>
        </div>

        <div class="grid gap-4 lg:grid-cols-2">
          <article v-for="metric in METRICS" :key="`${metric.key}-chart`" class="rounded-lg border border-slate-200 bg-white p-3 shadow-sm">
            <div class="mb-2 flex items-center justify-between">
              <h2 class="text-sm font-semibold text-slate-800">{{ metric.label }}</h2>
              <span class="text-xs text-slate-500">
                Current: {{ formatValue(latestValue(overview.series[metric.key]), metric.unit) }}
              </span>
            </div>
            <div class="h-40 rounded-md border border-slate-200 bg-slate-50 p-2">
              <svg class="h-full w-full" viewBox="0 0 100 100" preserveAspectRatio="none">
                <path
                  v-if="buildLinePath(overview.series[metric.key])"
                  :d="buildLinePath(overview.series[metric.key])"
                  fill="none"
                  stroke="var(--accent-600)"
                  stroke-width="1.8"
                  stroke-linecap="round"
                />
                <text
                  v-else
                  x="50"
                  y="50"
                  text-anchor="middle"
                  dominant-baseline="middle"
                  font-size="6"
                  fill="#64748b"
                >
                  No data
                </text>
              </svg>
            </div>
            <p class="mt-2 text-xs text-slate-400">
              {{ overview.series[metric.key].length }} points | step {{ overview.meta.step }} | window {{ overview.meta.window }}
            </p>
          </article>
        </div>
      </template>
    </div>
  </AdminLayout>
</template>
