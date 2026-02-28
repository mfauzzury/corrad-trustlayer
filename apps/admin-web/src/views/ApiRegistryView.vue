<script setup lang="ts">
import { computed, onMounted, ref } from "vue";
import { Link2, RefreshCw, ShieldCheck } from "lucide-vue-next";

import AdminLayout from "@/layouts/AdminLayout.vue";
import { fetchServiceRegistry } from "@/api/cms";
import type { ServiceRegistryEndpoint, ServiceRegistryService } from "@/types";

const loading = ref(true);
const error = ref("");
const query = ref("");
const services = ref<ServiceRegistryService[]>([]);
const endpoints = ref<ServiceRegistryEndpoint[]>([]);
const probing = ref(false);
const probeState = ref<Record<string, { status: "unknown" | "ok" | "fail"; code?: number; latencyMs?: number; message?: string }>>({});

const filteredServices = computed(() => {
  const q = query.value.trim().toLowerCase();
  if (!q) return services.value;
  return services.value.filter((service) =>
    [service.service_id, service.service_name, service.owner_team, service.upstream_base_url]
      .join(" ")
      .toLowerCase()
      .includes(q),
  );
});

function endpointsFor(serviceId: string) {
  return endpoints.value.filter((endpoint) => endpoint.service_id === serviceId);
}

function healthUri(service: ServiceRegistryService) {
  const publicHealth = service.routes.find((route) => route.route_name === "public-health" || route.uri.endsWith("/health"));
  return publicHealth?.uri || null;
}

async function probeService(service: ServiceRegistryService) {
  const uri = healthUri(service);
  if (!uri) {
    probeState.value[service.service_id] = { status: "unknown", message: "No health route" };
    return;
  }

  const started = performance.now();
  try {
    const response = await fetch(uri, { credentials: "include" });
    const elapsed = Math.round(performance.now() - started);
    if (response.ok) {
      probeState.value[service.service_id] = { status: "ok", code: response.status, latencyMs: elapsed };
    } else {
      probeState.value[service.service_id] = { status: "fail", code: response.status, latencyMs: elapsed, message: "Non-2xx" };
    }
  } catch (err) {
    const elapsed = Math.round(performance.now() - started);
    probeState.value[service.service_id] = {
      status: "fail",
      latencyMs: elapsed,
      message: err instanceof Error ? err.message : "Probe failed",
    };
  }
}

async function probeAll() {
  probing.value = true;
  try {
    await Promise.all(services.value.map((service) => probeService(service)));
  } finally {
    probing.value = false;
  }
}

async function load() {
  loading.value = true;
  error.value = "";
  try {
    const response = await fetchServiceRegistry();
    services.value = response.data.services;
    endpoints.value = response.data.endpoints;
  } catch (err) {
    error.value = err instanceof Error ? err.message : "Failed to load API registry";
  } finally {
    loading.value = false;
  }
  await probeAll();
}

onMounted(load);
</script>

<template>
  <AdminLayout>
    <div class="mx-auto max-w-7xl space-y-4">
      <div class="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
        <div class="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div>
            <div class="flex items-center gap-2">
              <Link2 class="h-5 w-5 text-[var(--accent-600)]" />
              <h1 class="page-title">API Registry</h1>
            </div>
            <p class="mt-1 text-sm text-slate-500">
              Map APIs to owning systems and contracts so upcoming services can be onboarded safely.
            </p>
          </div>
          <button
            class="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
            @click="load"
          >
            <RefreshCw class="h-4 w-4" />
            Refresh
          </button>
          <button
            class="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
            :disabled="probing"
            @click="probeAll"
          >
            <ShieldCheck class="h-4 w-4" :class="probing ? 'animate-pulse' : ''" />
            Probe Health
          </button>
        </div>
        <div class="mt-3">
          <input
            v-model="query"
            type="text"
            placeholder="Search by service id, name, team, upstream..."
            class="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 outline-none ring-[var(--accent-ring)] focus:ring-2"
          />
        </div>
      </div>

      <div v-if="loading" class="rounded-lg border border-slate-200 bg-white p-8 text-center text-sm text-slate-500 shadow-sm">
        Loading registry...
      </div>
      <div v-else-if="error" class="rounded-lg border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700 shadow-sm">
        {{ error }}
      </div>

      <div v-else class="space-y-4">
        <article
          v-for="service in filteredServices"
          :key="service.service_id"
          class="overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm"
        >
          <div class="border-b border-slate-100 px-4 py-3">
            <div class="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
              <div>
                <p class="text-sm font-semibold text-slate-900">{{ service.service_name }}</p>
                <p class="text-xs text-slate-500">{{ service.service_id }} | owner: {{ service.owner_team }}</p>
              </div>
              <div class="flex items-center gap-2 text-xs">
                <span
                  class="rounded-full px-2 py-0.5 font-medium"
                  :class="service.source === 'internal' ? 'bg-emerald-100 text-emerald-700' : 'bg-blue-100 text-blue-700'"
                >
                  {{ service.source }}
                </span>
                <span class="rounded-full bg-slate-100 px-2 py-0.5 font-medium text-slate-700">
                  {{ service.auth_mode }}
                </span>
              </div>
            </div>
            <p class="mt-1 text-xs break-all text-slate-500">Upstream: {{ service.upstream_base_url }}</p>
            <p class="text-xs text-slate-500">Health: {{ service.healthcheck_path }}</p>
            <p class="mt-1 text-xs">
              <span
                class="rounded-full px-2 py-0.5 font-medium"
                :class="probeState[service.service_id]?.status === 'ok'
                  ? 'bg-emerald-100 text-emerald-700'
                  : probeState[service.service_id]?.status === 'fail'
                    ? 'bg-rose-100 text-rose-700'
                    : 'bg-slate-100 text-slate-600'"
              >
                {{
                  probeState[service.service_id]?.status === 'ok'
                    ? `healthy (${probeState[service.service_id]?.code}, ${probeState[service.service_id]?.latencyMs}ms)`
                    : probeState[service.service_id]?.status === 'fail'
                      ? `unhealthy (${probeState[service.service_id]?.code || 'ERR'}, ${probeState[service.service_id]?.latencyMs || '-'}ms)`
                      : 'not probed'
                }}
              </span>
            </p>
          </div>

          <div class="grid gap-4 p-4 lg:grid-cols-2">
            <div>
              <h3 class="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">Gateway Routes</h3>
              <div class="space-y-2">
                <div
                  v-for="route in service.routes"
                  :key="`${service.service_id}-${route.route_name}-${route.uri}`"
                  class="rounded-md border border-slate-200 p-2"
                >
                  <div class="flex items-center justify-between gap-2">
                    <p class="text-sm font-medium text-slate-800">{{ route.route_name }}</p>
                    <span
                      class="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium"
                      :class="route.auth_required ? 'bg-amber-100 text-amber-700' : 'bg-emerald-100 text-emerald-700'"
                    >
                      <ShieldCheck class="h-3 w-3" />
                      {{ route.auth_required ? "protected" : "public" }}
                    </span>
                  </div>
                  <p class="mt-1 font-mono text-xs text-slate-600">{{ route.uri }}</p>
                  <p class="mt-0.5 text-xs text-slate-500">{{ route.methods.join(", ") }}</p>
                </div>
              </div>
            </div>

            <div>
              <h3 class="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">Internal Endpoint Mapping</h3>
              <div v-if="endpointsFor(service.service_id).length === 0" class="rounded-md border border-dashed border-slate-300 p-3 text-xs text-slate-500">
                No detailed endpoint catalog for this service yet (contract-only).
              </div>
              <div v-else class="space-y-2">
                <div
                  v-for="endpoint in endpointsFor(service.service_id)"
                  :key="`${endpoint.method}-${endpoint.path}`"
                  class="rounded-md border border-slate-200 p-2"
                >
                  <p class="text-xs font-semibold text-slate-700">{{ endpoint.method }} <span class="font-mono text-slate-900">{{ endpoint.path }}</span></p>
                  <p class="text-xs text-slate-500">{{ endpoint.group }} | {{ endpoint.auth }} | {{ endpoint.description }}</p>
                </div>
              </div>
            </div>
          </div>
        </article>
      </div>
    </div>
  </AdminLayout>
</template>
