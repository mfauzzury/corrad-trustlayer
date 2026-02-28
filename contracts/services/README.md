# External Service Contracts Registry

This repository does not contain future domain service code (`e-sewaan`, `e-hartanah`, `Educenter`).
It stores service contracts used by APISIX onboarding.

## Onboarding Workflow

1. Copy `service-template.yaml` to a new file in this folder, e.g. `e-sewaan.yaml`.
2. Fill all required fields from `schema.md`.
3. Open PR in this repo to register or update service routing contract.
4. Apply APISIX route/upstream changes from approved contract.

## Pre-registered Domain Placeholders

The following domain routes are already scaffolded in APISIX:

- `/sewaan/*` -> `e-sewaan.internal:8080`
- `/hartanah/*` -> `e-hartanah.internal:8080`
- `/educenter/*` -> `educenter.internal:8080`

Until the real services are reachable, these routes return upstream errors (expected).

## Naming Convention

- `service_id`: kebab-case unique identifier.
- APISIX route id: `{service_id}-{route_name}`.
- APISIX upstream id: `{service_id}-upstream`.
- Route tags should include owning team and domain (`team:...`, `domain:...`).
