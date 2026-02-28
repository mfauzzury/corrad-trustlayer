# Service Contract Schema

Required fields:

- `service_id`: unique kebab-case service identifier.
- `service_name`: human-readable name.
- `owner_team`: team responsible for operations.
- `upstream_base_url`: base URL reachable by APISIX.
- `healthcheck_path`: health endpoint path.
- `auth_mode`: `oidc_gateway` or `public`.
- `rate_limit.requests_per_second`: steady allowed RPS.
- `rate_limit.burst`: burst capacity.
- `routes[]`: list of route contracts.

Each route item requires:

- `route_name`: unique in service scope.
- `uri`: APISIX URI pattern.
- `methods`: allowed HTTP methods.
- `auth_required`: boolean.
- `upstream_path`: mapped upstream path/pattern.

Optional fields:

- `tags[]`: array of metadata labels.
- `notes`: free-form operational notes.
