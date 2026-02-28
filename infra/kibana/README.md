# Kibana Setup Guide

After stack startup (`npm run infra:up`), open Kibana at `http://localhost:5601`.

## Create Index Patterns

Create the following data views:

1. `apisix-access-*`
2. `api-server-*`

Use `@timestamp` as the time field.

## Starter Dashboard Widgets

Suggested Lens/Discover visualizations:

- APISIX request volume by `route_id`.
- APISIX status code distribution.
- API request count by `app.path`.
- API error events where `app.status_code >= 400`.
- Correlation trace by filtering `app.request_id`.

## Useful Discover Filters

- Gateway logs only:
  - `index: apisix-access-*`
- API logs only:
  - `index: api-server-*`
- Request trace:
  - `app.request_id: "<request-id>"`
