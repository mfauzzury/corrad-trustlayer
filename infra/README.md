# Trustlayer Infra Stack

This folder contains the platform scaffold for:
- Identity: Authentik
- API Gateway: Apache APISIX
- API Database: MySQL
- Metrics: Prometheus + Grafana
- Logging/Audit: Elasticsearch + Logstash + Kibana

## Bootstrap

1. Start infra:
   ```bash
   npm run infra:up
   ```
2. Start app services in another terminal:
   ```bash
   npm install
   npm run db:push
   npm run db:seed
   npm run dev:platform
   ```
   Optional containerized API (logs shipped to Logstash via GELF):
   ```bash
   docker compose --env-file infra/.env.example -f infra/docker-compose.yml --profile app up -d api-server
   ```
3. Configure Authentik OIDC provider:
   - Follow `infra/authentik/README.md`
4. Access tools:
   - Admin web (via APISIX): `http://localhost:9080/admin/`
   - API health (via APISIX): `http://localhost:9080/api/health`
   - API metrics (via APISIX): `http://localhost:9080/api/metrics`
   - MySQL: `127.0.0.1:3306`
   - Authentik: `http://localhost:9000`
   - Prometheus: `http://localhost:9090`
   - Grafana: `http://localhost:3000`
   - Elasticsearch: `http://localhost:9200`
   - Kibana: `http://localhost:5601`

## Operational Notes

- APISIX routes are declarative in `infra/apisix/apisix.yaml`.
- API upstream points to `host.docker.internal:4000` so the Node API can run locally.
- API default `DATABASE_URL` targets MySQL (`corrad_trustlayer`).
- APISIX sends access logs to Logstash HTTP input (`/apisix/logs`).
- API server logs JSON to stdout; containerized deployments can forward stdout with GELF/FluentBit to Logstash.
- Prometheus scrapes APISIX and API metrics endpoints.
- Kibana data-view/dashboard bootstrap steps are in `infra/kibana/README.md`.

## Troubleshooting

- APISIX `401` on protected routes: verify Authentik OIDC settings and APISIX env vars.
- Empty Grafana panels: verify Prometheus targets are `UP` at `/targets`.
- Missing Kibana logs: check Logstash logs via `npm run infra:logs`.

## Security Clarifications

- APISIX defines explicit local-session bypass routes for selected admin APIs; this is expected.
- Those endpoints remain enforced by API-server auth/CSRF middleware.
- For any shared/staging/production environment, replace placeholder secrets in `infra/.env`:
  - `OIDC_CLIENT_ID`, `OIDC_CLIENT_SECRET`
  - `GATEWAY_SHARED_SECRET`
  - `AUTHENTIK_SECRET_KEY`
