# auth-service

Backend-only auth API for the apps in this monorepo. Email + password and Google sign-in (OIDC), server-side sessions, JWT access tokens, per-app roles, cookies shared across subdomains. There is no UI here: the login pages live in `../../frontend/portfolio` and call this API. Commands and run steps are in `README.md`; do not duplicate them here.

## Architecture

    browser (portfolio /login, static) ── CORS + credentials ──> auth-api (FastAPI :8000) ─> Postgres 17 (own database)
    app servers (future-letter web) ── GET /auth/me + forwarded Cookie ──> auth-api
    backends (timeline-service) ── verify the `access` JWT with GET /.well-known/jwks.json

- This service owns the `users`, `auth_sessions`, `user_app_roles` and `oauth_identities` tables. No other service reads or writes them; consumers call `GET /auth/me` with the user's cookie.
- Other services reach it at `http://auth-api:8000` on the root compose network.

## Cross-service rules

- Routes have no prefix: `POST /auth/signup|login|logout`, `GET /auth/me`, `GET /auth/google/start|callback`, `GET /healthz`.
- Google sign-in is authorization code + PKCE (S256) with `state` and `nonce`. `start` stores them, plus the validated `next` URL, in a signed, host-only `google_login` cookie (path `/auth/google`, 10 minutes); `callback` checks `state`, exchanges the code, verifies the ID token against Google's JWKS, then starts a normal session. Failures redirect to `TRUSTED_ORIGIN/login?error=google`. An identity links to the existing user with the same email (Google only returns verified emails); a Google-only user has `password_hash = NULL` and cannot log in with a password.
- Google accepts plain-HTTP redirect URIs only on `localhost`, so dev registers `http://localhost:8081/auth/google/callback`. When the callback is hit on a host other than `AUTH_PUBLIC_URL`, it 303s to the same path on `AUTH_PUBLIC_URL`, where the cookies live. Unset `GOOGLE_CLIENT_ID`/`GOOGLE_CLIENT_SECRET`/`GOOGLE_REDIRECT_URI` make both routes 404.
- Session cookie `session`: `HttpOnly`, `SameSite=Lax`, `Domain=COOKIE_DOMAIN` so every subdomain receives it. `Lax` treats sibling subdomains as same-site, so every state-changing route checks the `Origin` header against `TRUSTED_ORIGIN` (`require_trusted_origin`), and CORS allows credentials for `TRUSTED_ORIGIN` only. New POST routes must use the origin check.
- Sessions slide: `GET /auth/me` extends `expires_at` and re-sets the cookie when under half of `SESSION_TTL_DAYS` (30) remains, never past `created_at + SESSION_MAX_DAYS` (90).
- `TRUSTED_ORIGIN` is the origin of the site that hosts the login pages (the portfolio). Exactly one origin.
- Roles are per app in `user_app_roles(user_id, app, role)`, set by hand in SQL, and returned as `roles: {app: role}` by `GET /auth/me` and in the `access` JWT. Consumers decide what a role allows; this service does not enforce roles.
- Cookies: `session` (opaque, 30-day sliding) and `access` (EdDSA JWT, `ACCESS_TTL_MINUTES`, default 15). Both `HttpOnly`, `Domain=COOKIE_DOMAIN`. `GET /auth/me` re-issues `access` when missing, past half its life, or its roles differ from the database. Logout clears both, but an issued access token stays valid until `exp`.
- The signing key is `JWT_PRIVATE_KEY_B64` (base64 of an Ed25519 PEM; `make keys` at the repo root generates it). The public key is published at `GET /.well-known/jwks.json`; the `kid` is derived from it.
- Schema source of truth is `src/backend/schema.py`; every schema change needs an Alembic migration.
- Config is env vars only. `.env` is gitignored, `.env.example` is the template. A new variable goes in the root `.env.example`, the root `docker-compose.yml`, and `config.py`.
- CI (`../../.github/workflows/backend-auth-service.yml`) runs backend ruff + pytest against Postgres and a linux/arm64 image build.

## Backend

Python 3.13, FastAPI, SQLAlchemy 2 (sync, psycopg 3), Alembic, pydantic-settings, argon2-cffi. Managed with `uv`; lint is `ruff` (line length 100).

### Layout (`src/backend/`)

- `api.py`: `create_app()` factory (uvicorn runs it with `--factory`; settings are read when it is called, not at import) adds CORS and the router. Engine is created in `lifespan` and stored on `app.state`. Routes: `GET /healthz`, `POST /auth/signup`, `POST /auth/login`, `POST /auth/logout`, `GET /auth/me`, `GET /auth/google/start`, `GET /auth/google/callback`.
- `auth.py`: argon2 password hashing, server-side sessions, `current_user` dependency, cookie helpers, `require_trusted_origin`. The cookie holds a random token; only its SHA-256 is stored in `auth_sessions`.
- `auth.py` also links provider identities to users (`find_or_create_oauth_user`).
- `oauth.py`: the Google OIDC client (authorization URL, code exchange over stdlib `urllib`, ID token verification with `PyJWKClient`), the sealed login-attempt cookie and `next` URL validation. `get_identity_provider` is the FastAPI dependency tests override with a fake.
- `models.py`: pydantic request/response models (`SignupRequest`, `LoginRequest`, `UserOut`, Google token response and ID token claims).
- `schema.py`: SQLAlchemy `User`, `AuthSession`, `UserAppRole`, `OAuthIdentity`. Source of truth for the DB.
- `config.py`: `Settings` (`database_url` and `trusted_origin` required; `session_ttl_days`, `cookie_secure`, `cookie_domain`; optional `google_client_id`, `google_client_secret`, `google_redirect_uri`, `auth_public_url`). Env var name is the upper-cased field.
- `db.py`: `make_engine()`. `migrate.py`: runs `alembic upgrade head`.
- `migrations/versions/`: Alembic revisions, ids are zero-padded sequence (`0001`).

### Rules

- Every state-changing route depends on `require_trusted_origin` (the cookie is shared across subdomains). CORS allows credentials for `trusted_origin` only.
- Login must not reveal whether an email exists: unknown email and wrong password give the same 401 and both pay one argon2 verify (`authenticate`).
- Request/response shapes are pydantic models. Do not return bare dicts except trivial health payloads.
- Schema change: edit `schema.py`, then `uv run alembic revision --autogenerate -m "..."`, review the generated file, keep `downgrade()` correct.
- A new dependency, external network call or email provider (verification, reset) needs approval first.

### Structure

- A new module is justified only by a new responsibility. Otherwise extend the module that owns the concern in Layout above.
- Limits: a function is at most 40 lines, a file at most 300 lines, a function takes at most 5 parameters, block nesting at most 3 levels. Over a limit, extract a named function.
- Names say what the thing is or does: full words, no single-letter names (except loop indices and comprehension variables), no vague names (`data`, `info`, `tmp`, `handle`, `process`). Functions are verb phrases, booleans read as questions, constants `UPPER_SNAKE`, modules and functions `snake_case`, classes `PascalCase`.
- No comments, ever: no `#` comments, no docstrings, no commented-out code. Exceptions: tool pragmas (`# type: ignore[...]`, `# noqa: ...`) and generated Alembic files in `migrations/`.
- Raise on failure; do not return `None` or error dicts. API errors use `HTTPException` with a specific status.
- Type every function signature. Known-shape data is a pydantic model or dataclass.

### Tests

- `tests/test_models.py`, `tests/test_oauth.py`: pure, no DB or network.
- `tests/test_auth.py`, `tests/test_google_login.py`: need `DATABASE_URL`, skipped otherwise; the shared `client` fixture is in `conftest.py`; the Google tests replace the provider with a fake. The fixture runs migrations and **deletes every row in `users`**. Never point it at a database with data you want.
- Run: `uv run ruff check . && uv run pytest` from the repo root.

### Docker

Image runs as `nobody` with the venv on `PATH`. Default command is `uvicorn --factory backend.api:create_app`; `migrate` overrides `command` in compose.
