# Authentik Bootstrap (APISIX OIDC)

After `npm run infra:up`, open Authentik at `http://localhost:9000`.

## 1) Login

- Email: value from `AUTHENTIK_BOOTSTRAP_EMAIL`
- Password: value from `AUTHENTIK_BOOTSTRAP_PASSWORD`

## 2) Create Provider

1. Go to `Applications -> Providers -> Create`.
2. Choose `OAuth2/OpenID Provider`.
3. Set:
   - Name: `corrad-oidc`
   - Client Type: `Confidential`
   - Signing Key: default
   - Redirect URIs: `http://localhost:9080/callback`

## 3) Create Application

1. Go to `Applications -> Applications -> Create`.
2. Set name `corrad-trustlayer` and slug `corrad`.
3. Attach provider `corrad-oidc`.
4. Assign access policy to required users/groups.

## 4) Copy Credentials to `infra/.env.example` values

- `OIDC_CLIENT_ID`
- `OIDC_CLIENT_SECRET`
- `OIDC_DISCOVERY_URL` (must match application slug)

## 5) Restart APISIX

```bash
docker compose --env-file infra/.env.example -f infra/docker-compose.yml restart apisix
```
