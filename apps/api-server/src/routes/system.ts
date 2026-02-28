import { Router } from "express";
import fs from "node:fs";
import path from "node:path";
import { parse as parseYaml } from "yaml";

import { sendOk } from "../utils/responses.js";

type EndpointDoc = {
  method: "GET" | "POST" | "PUT" | "DELETE";
  path: string;
  group: string;
  auth: "public" | "session";
  csrf: boolean;
  description: string;
  service_id: string;
};

type ContractServiceRoute = {
  route_name: string;
  uri: string;
  methods: string[];
  auth_required: boolean;
};

type ContractService = {
  service_id: string;
  service_name: string;
  owner_team: string;
  upstream_base_url: string;
  healthcheck_path: string;
  auth_mode: string;
  routes: ContractServiceRoute[];
  source: "contracts" | "internal";
};

const endpointDocs: EndpointDoc[] = [
  { service_id: "corrad-core", method: "GET", path: "/api/health", group: "system", auth: "public", csrf: false, description: "Service health status." },
  { service_id: "corrad-core", method: "GET", path: "/api/metrics", group: "system", auth: "public", csrf: false, description: "Prometheus metrics exposition." },
  { service_id: "corrad-core", method: "POST", path: "/api/auth/login", group: "auth", auth: "public", csrf: false, description: "Create session with email/password." },
  { service_id: "corrad-core", method: "POST", path: "/api/auth/logout", group: "auth", auth: "session", csrf: true, description: "Destroy active session." },
  { service_id: "corrad-core", method: "GET", path: "/api/auth/me", group: "auth", auth: "session", csrf: false, description: "Return current authenticated user + CSRF token." },
  { service_id: "corrad-core", method: "PUT", path: "/api/auth/me", group: "auth", auth: "session", csrf: true, description: "Update current user profile." },
  { service_id: "corrad-core", method: "POST", path: "/api/auth/password", group: "auth", auth: "session", csrf: true, description: "Change current user password." },
  { service_id: "corrad-core", method: "POST", path: "/api/auth/avatar", group: "auth", auth: "session", csrf: true, description: "Upload current user avatar." },
  { service_id: "corrad-core", method: "DELETE", path: "/api/auth/avatar", group: "auth", auth: "session", csrf: true, description: "Remove current user avatar." },
  { service_id: "corrad-core", method: "GET", path: "/api/settings", group: "settings", auth: "public", csrf: false, description: "Read public site settings used by login/admin shell." },
  { service_id: "corrad-core", method: "PUT", path: "/api/settings", group: "settings", auth: "session", csrf: true, description: "Update site settings." },
  { service_id: "corrad-core", method: "GET", path: "/api/settings/admin-menu-prefs", group: "settings", auth: "session", csrf: false, description: "Read admin menu preferences." },
  { service_id: "corrad-core", method: "PUT", path: "/api/settings/admin-menu-prefs", group: "settings", auth: "session", csrf: true, description: "Update admin menu preferences." },
  { service_id: "corrad-core", method: "GET", path: "/api/dashboard/summary", group: "dashboard", auth: "session", csrf: false, description: "Dashboard counters and recent entities." },
  { service_id: "corrad-core", method: "GET", path: "/api/posts", group: "content", auth: "session", csrf: false, description: "List posts." },
  { service_id: "corrad-core", method: "POST", path: "/api/posts", group: "content", auth: "session", csrf: true, description: "Create post." },
  { service_id: "corrad-core", method: "GET", path: "/api/posts/:id", group: "content", auth: "session", csrf: false, description: "Get post detail." },
  { service_id: "corrad-core", method: "PUT", path: "/api/posts/:id", group: "content", auth: "session", csrf: true, description: "Update post." },
  { service_id: "corrad-core", method: "DELETE", path: "/api/posts/:id", group: "content", auth: "session", csrf: true, description: "Delete post." },
  { service_id: "corrad-core", method: "GET", path: "/api/categories", group: "content", auth: "session", csrf: false, description: "List categories." },
  { service_id: "corrad-core", method: "POST", path: "/api/categories", group: "content", auth: "session", csrf: true, description: "Create category." },
  { service_id: "corrad-core", method: "GET", path: "/api/categories/:id", group: "content", auth: "session", csrf: false, description: "Get category detail." },
  { service_id: "corrad-core", method: "PUT", path: "/api/categories/:id", group: "content", auth: "session", csrf: true, description: "Update category." },
  { service_id: "corrad-core", method: "DELETE", path: "/api/categories/:id", group: "content", auth: "session", csrf: true, description: "Delete category." },
  { service_id: "corrad-core", method: "GET", path: "/api/pages", group: "content", auth: "session", csrf: false, description: "List pages." },
  { service_id: "corrad-core", method: "POST", path: "/api/pages", group: "content", auth: "session", csrf: true, description: "Create page." },
  { service_id: "corrad-core", method: "GET", path: "/api/pages/:id", group: "content", auth: "session", csrf: false, description: "Get page detail." },
  { service_id: "corrad-core", method: "PUT", path: "/api/pages/:id", group: "content", auth: "session", csrf: true, description: "Update page." },
  { service_id: "corrad-core", method: "DELETE", path: "/api/pages/:id", group: "content", auth: "session", csrf: true, description: "Delete page." },
  { service_id: "corrad-core", method: "GET", path: "/api/media", group: "media", auth: "session", csrf: false, description: "List uploaded media." },
  { service_id: "corrad-core", method: "POST", path: "/api/media/upload", group: "media", auth: "session", csrf: true, description: "Upload media file." },
  { service_id: "corrad-core", method: "DELETE", path: "/api/media/:id", group: "media", auth: "session", csrf: true, description: "Delete media item." },
  { service_id: "corrad-core", method: "GET", path: "/api/monitoring/overview", group: "monitoring", auth: "session", csrf: false, description: "Aggregated Prometheus metrics for API suite monitoring." },
  { service_id: "corrad-core", method: "GET", path: "/api/users", group: "iam", auth: "session", csrf: false, description: "List users." },
  { service_id: "corrad-core", method: "POST", path: "/api/users", group: "iam", auth: "session", csrf: true, description: "Create user." },
  { service_id: "corrad-core", method: "GET", path: "/api/users/:id", group: "iam", auth: "session", csrf: false, description: "Get user detail." },
  { service_id: "corrad-core", method: "PUT", path: "/api/users/:id", group: "iam", auth: "session", csrf: true, description: "Update user." },
  { service_id: "corrad-core", method: "DELETE", path: "/api/users/:id", group: "iam", auth: "session", csrf: true, description: "Delete user." },
  { service_id: "corrad-core", method: "GET", path: "/api/roles", group: "iam", auth: "session", csrf: false, description: "List roles." },
  { service_id: "corrad-core", method: "POST", path: "/api/roles", group: "iam", auth: "session", csrf: true, description: "Create role." },
  { service_id: "corrad-core", method: "GET", path: "/api/roles/:id", group: "iam", auth: "session", csrf: false, description: "Get role detail." },
  { service_id: "corrad-core", method: "PUT", path: "/api/roles/:id", group: "iam", auth: "session", csrf: true, description: "Update role." },
  { service_id: "corrad-core", method: "DELETE", path: "/api/roles/:id", group: "iam", auth: "session", csrf: true, description: "Delete role." },
  { service_id: "corrad-core", method: "GET", path: "/api/system/endpoints", group: "system", auth: "session", csrf: false, description: "Return API endpoint catalog for admin explorer." },
  { service_id: "corrad-core", method: "GET", path: "/api/system/services", group: "system", auth: "session", csrf: false, description: "Return API service registry (internal + contracts)." },
];

type ContractYaml = {
  service_id?: string;
  service_name?: string;
  owner_team?: string;
  upstream_base_url?: string;
  healthcheck_path?: string;
  auth_mode?: string;
  routes?: Array<{
    route_name?: string;
    uri?: string;
    methods?: string[];
    auth_required?: boolean;
  }>;
};

function readContractServices(): ContractService[] {
  const candidates = [
    path.resolve(process.cwd(), "contracts/services"),
    path.resolve(process.cwd(), "../contracts/services"),
    path.resolve(process.cwd(), "../../contracts/services"),
  ];
  const baseDir = candidates.find((dir) => fs.existsSync(dir));
  if (!baseDir) return [];

  const files = fs
    .readdirSync(baseDir)
    .filter((name) => name.endsWith(".yaml") && name !== "service-template.yaml");

  const services: ContractService[] = [];

  for (const file of files) {
    const content = fs.readFileSync(path.join(baseDir, file), "utf8");
    let parsed: ContractYaml = {};
    try {
      parsed = (parseYaml(content) as ContractYaml) ?? {};
    } catch {
      // Skip invalid YAML file but keep API available.
      continue;
    }

    const service_id = parsed.service_id ?? file.replace(/\.yaml$/, "");
    const service_name = parsed.service_name ?? service_id;
    const owner_team = parsed.owner_team ?? "unknown";
    const upstream_base_url = parsed.upstream_base_url ?? "";
    const healthcheck_path = parsed.healthcheck_path ?? "/health";
    const auth_mode = parsed.auth_mode ?? "oidc_gateway";

    const routes: ContractServiceRoute[] = (parsed.routes ?? []).map((route) => ({
      route_name: route.route_name ?? "route",
      uri: route.uri ?? "",
      methods: Array.isArray(route.methods) ? route.methods : [],
      auth_required: Boolean(route.auth_required),
    }));

    services.push({
      service_id,
      service_name,
      owner_team,
      upstream_base_url,
      healthcheck_path,
      auth_mode,
      routes,
      source: "contracts",
    });
  }

  return services.sort((a, b) => a.service_id.localeCompare(b.service_id));
}

export const systemRouter = Router();

systemRouter.get("/endpoints", (_req, res) => {
  return sendOk(res, {
    title: "CORRAD Trustlayer API Catalog",
    version: "v1",
    generatedAt: new Date().toISOString(),
    endpoints: endpointDocs,
  });
});

systemRouter.get("/services", (_req, res) => {
  const contractServices = readContractServices();
  const corradService: ContractService = {
    service_id: "corrad-core",
    service_name: "Corrad Core API",
    owner_team: "team-platform",
    upstream_base_url: "http://host.docker.internal:4000",
    healthcheck_path: "/api/health",
    auth_mode: "session_or_gateway",
    source: "internal",
    routes: [
      { route_name: "core-api", uri: "/api/*", methods: ["GET", "POST", "PUT", "PATCH", "DELETE"], auth_required: true },
      { route_name: "public-health", uri: "/api/health", methods: ["GET"], auth_required: false },
      { route_name: "public-metrics", uri: "/api/metrics", methods: ["GET"], auth_required: false },
      { route_name: "monitoring-overview", uri: "/api/monitoring/overview", methods: ["GET"], auth_required: true },
    ],
  };

  return sendOk(res, {
    services: [corradService, ...contractServices],
    endpoints: endpointDocs,
  });
});
