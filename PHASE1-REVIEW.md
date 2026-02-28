# Phase 1 Review & Improvement Recommendations

> Reviewed: 2026-02-28

---

## Verification Summary

| Component | Location | Verdict |
|-----------|----------|---------|
| Monitoring page (`/platform/monitoring`) | `apps/admin-web/src/views/ApiMonitoringView.vue` | Verified |
| Monitoring API (`GET /api/monitoring/overview`) | `apps/api-server/src/routes/monitoring.ts` | Verified |
| 5s response cache + Zod validation | `apps/api-server/src/routes/monitoring.ts` | Verified |
| Window/step selectors + 15s auto-refresh | `apps/admin-web/src/views/ApiMonitoringView.vue` | Verified |
| KPI cards + SVG trend charts | Native SVG rendering, no external lib | Verified |
| Security metrics (401/403/429) | Included in both instant + range queries | Verified |
| Warning panel for partial failures | Graceful per-metric error capture | Verified |
| API Suite menu group | `apps/admin-web/src/config/admin-menu.ts` | Verified |
| API Registry (`/platform/api-registry`) | `apps/admin-web/src/views/ApiRegistryView.vue` | Verified |
| `GET /api/system/services` | `apps/api-server/src/routes/system.ts` | Verified |
| Contract YAML loading (e-sewaan, e-hartanah, educenter) | `contracts/services/*.yaml` | Verified |
| Health probing with latency | Client-side fetch + `performance.now()` | Verified |
| APISIX session bypass routes | `infra/apisix/apisix.yaml` (7+ bypass routes) | Verified |
| `dev:platform` resource optimization | Runs infra + CMS only (no extra Next frontend) | Verified |
| Audit Trail + Logging placeholders | Stub pages present | Verified |
| 42 documented corrad-core endpoints | `apps/api-server/src/routes/system.ts` | Verified |

**Overall: All Phase 1 deliverables are present and structurally sound.**

---

## Improvement Recommendations

### HIGH Priority

#### 1. Add `fetch` timeout for Prometheus queries

**File:** `apps/api-server/src/routes/monitoring.ts`

The `fetchPrometheus` function has no timeout. A hanging Prometheus will block API responses indefinitely.

```typescript
const controller = new AbortController();
const timeoutId = setTimeout(() => controller.abort(), 10_000);
try {
  const response = await fetch(url, { signal: controller.signal });
  // ...
} finally {
  clearTimeout(timeoutId);
}
```

#### 2. Cache TTL / auto-refresh misalignment

Cache TTL = 5s but auto-refresh = 15s. Users see stale cached data for 10s between refreshes.

**Options:**
- Reduce auto-refresh to 5s (match cache), or
- Increase cache TTL to ~12s if 15s refresh is intentional

#### 3. Inconsistent Prometheus rate windows

`gatewayRps` uses `rate(...[1m])` while `gatewayErrorPct` uses `rate(...[5m])`. Misaligned windows cause calculation inconsistencies. Standardize all to `[5m]`.

---

### MEDIUM Priority

#### 4. YAML parsing fragility

**File:** `apps/api-server/src/routes/system.ts` (`readContractServices`)

Currently uses regex to parse YAML. This is brittle — complex YAML (multiline values, comments, anchors) will break. Replace with a proper YAML parser (`js-yaml` or `yaml` package).

#### 5. Auth expiry during monitoring auto-refresh

If the session expires while viewing the monitoring page, the 15s auto-refresh fails silently. Add 401 detection and redirect to login:

```typescript
if (response.status === 401) {
  router.push('/login');
  return;
}
```

#### 6. Prometheus query strings exposed in warnings

The warnings array includes the full PromQL query string, which is sent to the frontend. In production, this leaks internal infrastructure details. Redact the `query` field from client responses.

#### 7. Bypass routes security posture

Multiple API routes bypass APISIX auth (`/api/settings*`, `/api/media*`, `/api/system*`, `/api/monitoring*`). These rely on the API server's own `requireAuth` middleware, which is correct — but this dual-auth model should be documented clearly. If the API server is ever exposed directly (bypassing APISIX), these endpoints are already protected, but it's worth noting in security docs.

---

### LOW Priority

#### 8. Silent `parsePromValue` failures

**File:** `apps/api-server/src/routes/monitoring.ts`

`parsePromValue` returns `null` for NaN/Infinity without logging. Add a `console.warn` to aid debugging when metrics show "N/A".

#### 9. SVG path edge case

**File:** `apps/admin-web/src/views/ApiMonitoringView.vue`

`buildLinePath` doesn't validate that computed `x`/`y` coords are finite before building the SVG path string. Add a `Number.isFinite()` guard.

#### 10. No test coverage for cache behavior

The 5s cache in the monitoring route is untested. Add a test that verifies cached vs. fresh responses based on TTL.

#### 11. Logstash `batch_max_size: 1`

**File:** `infra/apisix/apisix.yaml`

The http-logger plugin logs every request individually. This creates high overhead under load. Consider increasing to `batch_max_size: 10` with a short `buffer_duration`.

#### 12. Placeholder secrets in configs

Both `apisix.yaml` and `.env.example` contain `replace-with-*` placeholder values for OIDC credentials and gateway secrets. Ensure onboarding docs prominently flag this — a missed replacement will cause silent auth failures.

---

## Architecture Observations (Positive)

- Clean workspace separation (`api-server` + `admin-web`) with shared contracts
- Type safety throughout (Zod on backend, TypeScript on both ends)
- Graceful degradation — partial Prometheus failures don't crash the UI
- YAML-based service contracts are a good extensibility pattern for onboarding new services
- Native SVG charts avoid charting library bloat
- CSRF protection on all state-changing endpoints
- 42-endpoint catalog is comprehensive and well-categorized

---

## Suggested Phase 2 Priorities

Based on the placeholder pages and current architecture:

1. **Audit Trail** — Correlate APISIX http-logger events with API server request logs. Elasticsearch is already receiving gateway logs via Logstash — the data pipeline exists, just need the query + UI layer.
2. **Logging** — Build an Elasticsearch query interface in the admin UI (the ELK stack is already deployed).
3. **Alerting rules** — Define Prometheus alerting rules for the security metrics (401/403/429 spike detection) since the monitoring foundation is in place.
4. **Replace regex YAML parser** — Before adding more contract services, swap to `js-yaml` to avoid edge-case parsing failures.
