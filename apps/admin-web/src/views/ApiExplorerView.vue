<script setup lang="ts">
import { computed, onMounted, ref } from "vue";
import { BookOpen, ShieldCheck, ShieldOff } from "lucide-vue-next";

import AdminLayout from "@/layouts/AdminLayout.vue";
import { fetchApiEndpoints } from "@/api/cms";
import type { ApiEndpointDoc } from "@/types";

const loading = ref(true);
const error = ref("");
const catalogTitle = ref("API Explorer");
const catalogVersion = ref("v1");
const generatedAt = ref("");
const query = ref("");
const methodFilter = ref<"ALL" | ApiEndpointDoc["method"]>("ALL");
const authFilter = ref<"ALL" | ApiEndpointDoc["auth"]>("ALL");
const endpoints = ref<ApiEndpointDoc[]>([]);

const methods: Array<"ALL" | ApiEndpointDoc["method"]> = ["ALL", "GET", "POST", "PUT", "DELETE"];
const authModes: Array<"ALL" | ApiEndpointDoc["auth"]> = ["ALL", "public", "session"];

const filteredEndpoints = computed(() => {
  const q = query.value.trim().toLowerCase();
  return endpoints.value.filter((endpoint) => {
    if (methodFilter.value !== "ALL" && endpoint.method !== methodFilter.value) return false;
    if (authFilter.value !== "ALL" && endpoint.auth !== authFilter.value) return false;
    if (!q) return true;
    return [endpoint.path, endpoint.description, endpoint.group, endpoint.method].some((value) =>
      value.toLowerCase().includes(q),
    );
  });
});

const counts = computed(() => ({
  total: endpoints.value.length,
  public: endpoints.value.filter((e) => e.auth === "public").length,
  protected: endpoints.value.filter((e) => e.auth === "session").length,
}));

async function loadCatalog() {
  loading.value = true;
  error.value = "";
  try {
    const response = await fetchApiEndpoints();
    catalogTitle.value = response.data.title;
    catalogVersion.value = response.data.version;
    generatedAt.value = response.data.generatedAt;
    endpoints.value = response.data.endpoints;
  } catch (e) {
    error.value = e instanceof Error ? e.message : "Failed to load API catalog";
  } finally {
    loading.value = false;
  }
}

onMounted(loadCatalog);

function methodClass(method: ApiEndpointDoc["method"]) {
  if (method === "GET") return "bg-emerald-100 text-emerald-700";
  if (method === "POST") return "bg-blue-100 text-blue-700";
  if (method === "PUT") return "bg-amber-100 text-amber-700";
  return "bg-rose-100 text-rose-700";
}
</script>

<template>
  <AdminLayout>
    <div class="mx-auto max-w-7xl space-y-4">
      <div class="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div class="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div>
            <div class="flex items-center gap-2">
              <BookOpen class="h-5 w-5 text-slate-700" />
              <h1 class="page-title">API Explorer</h1>
            </div>
            <p class="mt-1 text-sm text-slate-500">{{ catalogTitle }} ({{ catalogVersion }})</p>
            <p v-if="generatedAt" class="mt-0.5 text-xs text-slate-400">Generated: {{ new Date(generatedAt).toLocaleString() }}</p>
          </div>
          <button
            class="inline-flex items-center justify-center rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
            @click="loadCatalog"
          >
            Refresh
          </button>
        </div>
      </div>

      <div class="grid gap-3 sm:grid-cols-3">
        <article class="rounded-lg border border-slate-200 bg-white p-3 shadow-sm">
          <p class="text-xs uppercase tracking-wide text-slate-500">Total</p>
          <p class="mt-1 text-2xl font-semibold text-slate-900">{{ counts.total }}</p>
        </article>
        <article class="rounded-lg border border-emerald-200 bg-emerald-50 p-3 shadow-sm">
          <div class="flex items-center gap-2 text-emerald-700"><ShieldOff class="h-4 w-4" /><p class="text-xs uppercase tracking-wide">Public</p></div>
          <p class="mt-1 text-2xl font-semibold text-emerald-700">{{ counts.public }}</p>
        </article>
        <article class="rounded-lg border border-blue-200 bg-blue-50 p-3 shadow-sm">
          <div class="flex items-center gap-2 text-blue-700"><ShieldCheck class="h-4 w-4" /><p class="text-xs uppercase tracking-wide">Protected</p></div>
          <p class="mt-1 text-2xl font-semibold text-blue-700">{{ counts.protected }}</p>
        </article>
      </div>

      <div class="rounded-lg border border-slate-200 bg-white p-3 shadow-sm">
        <div class="grid gap-2 md:grid-cols-3">
          <input
            v-model="query"
            type="text"
            placeholder="Search method, path, group..."
            class="w-full rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-900 outline-none ring-violet-200 focus:ring-2"
          />
          <select
            v-model="methodFilter"
            class="w-full rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-900 outline-none ring-violet-200 focus:ring-2"
          >
            <option v-for="method in methods" :key="method" :value="method">{{ method }}</option>
          </select>
          <select
            v-model="authFilter"
            class="w-full rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-900 outline-none ring-violet-200 focus:ring-2"
          >
            <option v-for="auth in authModes" :key="auth" :value="auth">{{ auth }}</option>
          </select>
        </div>
      </div>

      <div v-if="loading" class="rounded-lg border border-slate-200 bg-white p-8 text-center text-sm text-slate-500 shadow-sm">
        Loading API catalog...
      </div>

      <div v-else-if="error" class="rounded-lg border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700 shadow-sm">
        {{ error }}
      </div>

      <div v-else class="overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm">
        <table class="min-w-full divide-y divide-slate-200">
          <thead class="bg-slate-50">
            <tr>
              <th class="px-3 py-2 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">Method</th>
              <th class="px-3 py-2 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">Path</th>
              <th class="px-3 py-2 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">Auth</th>
              <th class="px-3 py-2 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">CSRF</th>
              <th class="px-3 py-2 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">Description</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-100">
            <tr v-for="endpoint in filteredEndpoints" :key="`${endpoint.method}:${endpoint.path}`" class="hover:bg-slate-50/70">
              <td class="px-3 py-2">
                <span class="rounded-full px-2 py-0.5 text-xs font-semibold" :class="methodClass(endpoint.method)">
                  {{ endpoint.method }}
                </span>
              </td>
              <td class="px-3 py-2">
                <code class="rounded bg-slate-100 px-1.5 py-0.5 text-xs text-slate-800">{{ endpoint.path }}</code>
                <p class="mt-1 text-xs text-slate-500">{{ endpoint.group }}</p>
              </td>
              <td class="px-3 py-2 text-xs font-medium text-slate-700">{{ endpoint.auth }}</td>
              <td class="px-3 py-2 text-xs text-slate-700">{{ endpoint.csrf ? "required" : "no" }}</td>
              <td class="px-3 py-2 text-sm text-slate-700">{{ endpoint.description }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </AdminLayout>
</template>

