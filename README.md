# Corrad Trustlayer

Corrad Trustlayer is a gateway and monitoring scaffold built on top of `corrad-express`.
It provides an API platform baseline for current and future services with unified auth, metrics, and audit logging.

## Stack

- Identity: Authentik
- Gateway: Apache APISIX
- API Database: MySQL
- Metrics: Prometheus + Grafana
- Logging/Audit: Elasticsearch + Logstash + Kibana
- Base app scaffold: `apps/api-server` (Express) + `apps/admin-web` (Vue) + root Next UI

## Quick Start

1. Install dependencies:
   ```bash
   npm install
   ```
2. Prepare app env files:
   ```bash
   cp apps/api-server/.env.example apps/api-server/.env
   cp apps/admin-web/.env.example apps/admin-web/.env
   ```
3. Start platform infrastructure:
   ```bash
   npm run infra:up
   ```
4. Prepare MySQL schema and seed:
   ```bash
   npm run db:push
   npm run db:seed
   ```
5. Start local app services:
   ```bash
   npm run dev:cms
   ```
   Optional (legacy reference Next UI):
   ```bash
   npm run dev:next
   ```

Or run with one command:

```bash
npm run dev:platform
```

## Key Endpoints

- Next UI (via APISIX): `http://localhost:9080/`
- Admin web (via APISIX): `http://localhost:9080/admin/`
- API health (via APISIX): `http://localhost:9080/api/health`
- API metrics (via APISIX): `http://localhost:9080/api/metrics`
- Authentik: `http://localhost:9000`
- Prometheus: `http://localhost:9090`
- Grafana: `http://localhost:3000`
- Kibana: `http://localhost:5601`
- MySQL: `127.0.0.1:3306` (database `corrad_trustlayer`)

## Auth Contract

APISIX enforces OIDC with Authentik for protected routes and forwards identity headers:

- `x-user-id`
- `x-user-email`
- `x-user-roles`
- `x-auth-provider`
- `x-request-id`

API server trusts gateway identity only when `x-gateway-secret` matches `TRUSTED_GATEWAY_SECRET`.
Local cookie-based login remains available for direct non-gateway development.

## Security Notes

- This project intentionally uses a dual-auth model for local-admin compatibility:
  - APISIX OIDC on protected gateway routes.
  - API-server `requireAuth` + CSRF on session routes.
- Several `/api/*` paths are explicitly routed as local-session bypasses in APISIX (for admin workflows). These are still protected by API middleware and are not public.
- Replace all `replace-with-*` placeholders in env/config before non-local deployment (OIDC client/secret, gateway shared secret, session secret).

## Service Registry for External Repos

Future services (`e-sewaan`, `e-hartanah`, `Educenter`) are onboarded through contracts only:

- `contracts/services/service-template.yaml`
- `contracts/services/schema.md`
- `contracts/services/README.md`

## Notes

- Upstream base theme/scaffold source is documented in `UPSTREAM.md`.
- This scaffold is local-dev oriented first; TLS/HA/hardening are deferred.
- Resource-optimized default is now Corrad admin + API (`npm run dev:platform`).
