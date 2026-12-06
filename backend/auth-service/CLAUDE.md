# auth-service

Backend-only auth API for every app in this monorepo: email + password, server-side sessions, EdDSA JWT access tokens, per-app roles, cookies shared across subdomains. There is no UI here; the login pages live in `../../frontend/portfolio`.

## Flow

    browser (portfolio /login) ── CORS + credentials ──> auth-api (FastAPI :8000) ─> Postgres `auth`
    letters-web server ── GET /auth/me + forwarded Cookie ──> auth-api ─> 200 {id, email, roles} | 401
    timeline-api, letters-api ── GET /.well-known/jwks.json (cached) ──> auth-api
                                  └─ verify the `access` cookie locally

    login ─> session row (SHA-256 of the cookie token) ─> cookies `session` + `access`
    GET /auth/me ─> slide the session ─> re-issue `access` if missing, half-expired or roles changed

- Owns `users`, `auth_sessions` and `user_app_roles`. No other service reads them; consumers call `GET /auth/me` or verify `access`.
- Other services reach it at `http://auth-api:8000` on the root compose network.

## Rules

- Routes have no prefix: `POST /auth/signup|login|logout`, `GET /auth/me`, `GET /healthz`, `GET /.well-known/jwks.json`.
- Cookies are `HttpOnly` with `Domain=COOKIE_DOMAIN`. `SameSite=Lax` treats sibling subdomains as same-site, so every state-changing route depends on `require_trusted_origin`, and CORS allows credentials for `TRUSTED_ORIGIN` only (exactly one origin: the portfolio).
- Sessions slide: `GET /auth/me` extends `expires_at` when under half of `SESSION_TTL_DAYS` (30) remains, never past `created_at + SESSION_MAX_DAYS` (90). Logout clears both cookies, but an issued `access` stays valid until `exp`.
- Roles are per app (`user_app_roles(user_id, app, role)`), set by hand in SQL, returned as `roles: {app: role}`. Consumers decide what a role allows; this service does not enforce roles.
- Signing key: `JWT_PRIVATE_KEY_B64` (base64 of an Ed25519 PEM; `make keys` generates it). The JWKS `kid` is derived from the public key.
- Login must not reveal whether an email exists: unknown email and wrong password return the same 401 and both pay one argon2 verify.
- Schema source of truth is `src/backend/schema.py`; a change goes through the `db-change` skill.
- A new email provider (verification, reset) is a dependency and an external call: ask first.
- `tests/test_auth.py` **deletes every row in `users`**. Never point `DATABASE_URL` at a database with data you want.
