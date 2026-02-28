<script setup lang="ts">
import {
  Cpu,
  Database,
  Gauge,
  Network,
  Route,
  Server,
  Shield,
  Terminal,
} from "lucide-vue-next";

import AdminLayout from "@/layouts/AdminLayout.vue";

type StackItem = { name: string; version: string; description?: string };
type StackGroup = { label: string; icon: unknown; color: { bg: string; text: string }; items: StackItem[] };
type ServiceLink = { name: string; url: string; description: string };

const stack: StackGroup[] = [
  {
    label: "Identity & Gateway",
    icon: Shield,
    color: { bg: "bg-amber-100", text: "text-amber-700" },
    items: [
      { name: "Authentik", version: "latest", description: "OIDC identity provider for gateway auth" },
      { name: "Apache APISIX", version: "3.9", description: "API gateway, request-id, OIDC, and routing" },
      { name: "etcd", version: "3.5", description: "APISIX config store" },
    ],
  },
  {
    label: "Metrics & Observability",
    icon: Gauge,
    color: { bg: "bg-blue-100", text: "text-blue-700" },
    items: [
      { name: "Prometheus", version: "2.53", description: "Scrapes APISIX and API metrics" },
      { name: "Grafana", version: "11.2", description: "Dashboards for latency/error/throughput" },
      { name: "prom-client", version: "15", description: "Express metrics instrumentation" },
    ],
  },
  {
    label: "Logging & Audit",
    icon: Terminal,
    color: { bg: "bg-rose-100", text: "text-rose-700" },
    items: [
      { name: "Elasticsearch", version: "8.14", description: "Indexed log storage" },
      { name: "Logstash", version: "8.14", description: "APISIX/API log ingestion pipeline" },
      { name: "Kibana", version: "8.14", description: "Log exploration by request_id" },
    ],
  },
  {
    label: "Application Layer",
    icon: Server,
    color: { bg: "bg-emerald-100", text: "text-emerald-700" },
    items: [
      { name: "Admin Web (Vue + Vite)", version: "current", description: "Admin UI proxied at /admin via APISIX" },
      { name: "API Server (Express + Prisma)", version: "current", description: "REST API with CSRF/session fallback and gateway trust headers" },
      { name: "MySQL", version: "8.4", description: "Primary database for CMS and settings" },
    ],
  },
];

const serviceLinks: ServiceLink[] = [
  { name: "Gateway Entry", url: "http://localhost:9080/", description: "Primary entrypoint via APISIX" },
  { name: "Admin Web", url: "http://localhost:9080/admin/", description: "Vue admin through gateway" },
  { name: "Authentik", url: "http://localhost:9000", description: "Identity management UI" },
  { name: "Grafana", url: "http://localhost:3000", description: "Metrics dashboards" },
  { name: "Prometheus", url: "http://localhost:9090", description: "Metrics scrape/queries" },
  { name: "Kibana", url: "http://localhost:5601", description: "Logs and audit search" },
  { name: "Elasticsearch", url: "http://localhost:9200", description: "Log index API" },
  { name: "API Explorer", url: "/admin/settings/api-explorer", description: "In-admin endpoint catalog" },
];
</script>

<template>
  <AdminLayout>
    <div class="mx-auto max-w-7xl space-y-4">
      <!-- ───── Hero Header ───── -->
      <div class="flex items-center justify-between">
        <h1 class="page-title">System Information</h1>
      </div>

      <!-- ───── Architecture Overview ───── -->
      <article class="rounded-lg border border-slate-200 bg-white shadow-sm">
        <div class="flex items-center gap-2 border-b border-slate-100 px-4 py-2.5">
          <Cpu class="h-4 w-4 text-slate-600" />
          <h2 class="text-sm font-semibold text-slate-900">Architecture (Trustlayer)</h2>
        </div>
        <div class="p-4">
          <div class="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <div class="rounded-lg border border-slate-200 p-3">
              <div class="flex items-center gap-2">
                <Route class="h-4 w-4 text-amber-600" />
                <p class="text-sm font-semibold text-slate-900">Gateway First</p>
              </div>
              <p class="mt-1.5 text-xs text-slate-500">Traffic enters APISIX on :9080, with route-level auth, request-id, and upstream forwarding.</p>
            </div>
            <div class="rounded-lg border border-slate-200 p-3">
              <div class="flex items-center gap-2">
                <Shield class="h-4 w-4 text-blue-600" />
                <p class="text-sm font-semibold text-slate-900">Identity</p>
              </div>
              <p class="mt-1.5 text-xs text-slate-500">Authentik provides OIDC. APISIX validates tokens and forwards normalized identity headers to services.</p>
            </div>
            <div class="rounded-lg border border-slate-200 p-3">
              <div class="flex items-center gap-2">
                <Gauge class="h-4 w-4 text-emerald-600" />
                <p class="text-sm font-semibold text-slate-900">Observability</p>
              </div>
              <p class="mt-1.5 text-xs text-slate-500">Prometheus + Grafana for metrics; ELK for request/audit logs correlated by request_id.</p>
            </div>
            <div class="rounded-lg border border-slate-200 p-3">
              <div class="flex items-center gap-2">
                <Network class="h-4 w-4 text-slate-700" />
                <p class="text-sm font-semibold text-slate-900">Service Contracts</p>
              </div>
              <p class="mt-1.5 text-xs text-slate-500">External domains (e-sewaan, e-hartanah, Educenter) are onboarded via contracts in this repo.</p>
            </div>
          </div>
        </div>
      </article>

      <article class="rounded-lg border border-slate-200 bg-white shadow-sm">
        <div class="flex items-center gap-2 border-b border-slate-100 px-4 py-2.5">
          <Server class="h-4 w-4 text-slate-600" />
          <h2 class="text-sm font-semibold text-slate-900">Service Access</h2>
        </div>
        <div class="grid gap-3 p-4 sm:grid-cols-2 lg:grid-cols-3">
          <a
            v-for="svc in serviceLinks"
            :key="svc.name"
            :href="svc.url"
            class="rounded-lg border border-slate-200 p-3 transition hover:border-slate-300 hover:bg-slate-50"
            :target="svc.url.startsWith('http') ? '_blank' : undefined"
            :rel="svc.url.startsWith('http') ? 'noreferrer' : undefined"
          >
            <p class="text-sm font-semibold text-slate-900">{{ svc.name }}</p>
            <p class="mt-0.5 break-all text-xs text-violet-600">{{ svc.url }}</p>
            <p class="mt-1.5 text-xs text-slate-500">{{ svc.description }}</p>
          </a>
        </div>
      </article>

      <!-- ───── Stack Groups ───── -->
      <div class="grid gap-4 lg:grid-cols-2">
        <article v-for="group in stack" :key="group.label" class="rounded-lg border border-slate-200 bg-white shadow-sm">
          <div class="flex items-center gap-2 border-b border-slate-100 px-4 py-2.5">
            <component :is="group.icon" class="h-4 w-4" :class="group.color.text" />
            <h2 class="text-sm font-semibold text-slate-900">{{ group.label }}</h2>
          </div>
          <div class="divide-y divide-slate-100">
            <div v-for="item in group.items" :key="item.name" class="flex items-center justify-between px-4 py-2">
              <div class="min-w-0 flex-1">
                <p class="text-sm font-medium text-slate-900">{{ item.name }}</p>
                <p v-if="item.description" class="text-xs text-slate-400">{{ item.description }}</p>
              </div>
              <span class="ml-3 shrink-0 rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-mono text-slate-600">{{ item.version }}</span>
            </div>
          </div>
        </article>
      </div>

      <!-- ───── Database Schema ───── -->
      <article class="rounded-lg border border-slate-200 bg-white shadow-sm">
        <div class="flex items-center gap-2 border-b border-slate-100 px-4 py-2.5">
          <Database class="h-4 w-4 text-emerald-600" />
          <h2 class="text-sm font-semibold text-slate-900">Core Data Models</h2>
        </div>
        <div class="p-4">
          <div class="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            <div v-for="model in [
              { name: 'User', desc: 'Admin users with roles and credentials' },
              { name: 'Session', desc: 'Authentication sessions with expiry' },
              { name: 'Post', desc: 'Blog posts with draft/published/archived states' },
              { name: 'Page', desc: 'Static pages with publish workflow' },
              { name: 'Media', desc: 'Uploaded files with image metadata' },
              { name: 'Setting', desc: 'Key-value site configuration pairs' },
              { name: 'Role', desc: 'Role/permission mappings for admin authorization' },
            ]" :key="model.name" class="rounded-lg border border-slate-200 px-3 py-2">
              <p class="text-sm font-medium text-slate-900">{{ model.name }}</p>
              <p class="mt-0.5 text-xs text-slate-400">{{ model.desc }}</p>
            </div>
          </div>
        </div>
      </article>
    </div>
  </AdminLayout>
</template>
