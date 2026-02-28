# Upstream Reference

This repository is scaffolded from:
- Upstream: `https://github.com/mfauzzury/corrad-express`
- Imported on: `2026-02-27`

## Sync Strategy

1. Add upstream remote locally:
   ```bash
   git remote add corrad-express https://github.com/mfauzzury/corrad-express.git
   ```
2. Fetch upstream changes:
   ```bash
   git fetch corrad-express
   ```
3. Merge or cherry-pick updates into this repo while preserving:
   - `infra/` platform stack files
   - `contracts/services/` service registry contracts
   - monitoring and gateway auth middleware in `apps/api-server`
4. Resolve conflicts in favor of Trustlayer platform interfaces (APISIX/Auth/metrics/logging).
