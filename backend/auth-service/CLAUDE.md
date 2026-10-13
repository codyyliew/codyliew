# auth-service

Backend-only auth API for the sibling apps (first consumer: `../future-letter`). Email + password, server-side sessions, one cookie shared across subdomains. There is no UI here: the login pages live in the main-domain site (`../portfolio`) and call this API. Commands and run steps are in `README.md`; do not duplicate them here.

## Architecture

    browser (portfolio /login, static) ── CORS + credentials ──> auth-api (FastAPI :8000) ─> Postgres 17 (own database)
    sibling app servers (e.g. future-letter proxy) ── GET /auth/me + forwarded Cookie ──> auth-api

- This service owns the `users` and `auth_sessions` tables. No other service reads or writes them; consumers call `GET /auth/me` with the user's cookie.
- `auth-api` joins the external Docker network `auth-net` (alias `auth-api`) so sibling stacks reach it at `http://auth-api:8000`. Create it once: `docker network create auth-net`.

## Cross-service rules

- Routes have no prefix: `POST /auth/signup|login|logout`, `GET /auth/me`, `GET /healthz`.
- Session cookie `session`: `HttpOnly`, `SameSite=Lax`, `Domain=COOKIE_DOMAIN` so every subdomain receives it. `Lax` treats sibling subdomains as same-site, so every state-changing route checks the `Origin` header against `TRUSTED_ORIGIN` (`require_trusted_origin`), and CORS allows credentials for `TRUSTED_ORIGIN` only. New POST routes must use the origin check.
- Sessions slide: `GET /auth/me` extends `expires_at` and re-sets the cookie when under half of `SESSION_TTL_DAYS` (30) remains, never past `created_at + SESSION_MAX_DAYS` (90).
- `TRUSTED_ORIGIN` is the origin of the site that hosts the login pages (the portfolio). Exactly one origin.
- `users.role` (default `member`, set by hand in SQL) is returned by `GET /auth/me`. Consumers decide what a role allows; this service does not enforce roles.
- Schema source of truth is `src/backend/schema.py`; every schema change needs an Alembic migration.
- Config is env vars only. `.env` is gitignored, `.env.example` is the template. A new variable goes in `.env.example`, `docker-compose.yml`, and `config.py`.
- CI (`.github/workflows/ci.yml`) runs backend ruff + pytest against Postgres and a linux/arm64 image build.

## Backend

Python 3.13, FastAPI, SQLAlchemy 2 (sync, psycopg 3), Alembic, pydantic-settings, argon2-cffi. Managed with `uv`; lint is `ruff` (line length 100).

### Layout (`src/backend/`)

- `api.py`: `create_app()` factory (uvicorn runs it with `--factory`; settings are read when it is called, not at import) adds CORS and the router. Engine is created in `lifespan` and stored on `app.state`. Routes: `GET /healthz`, `POST /auth/signup`, `POST /auth/login`, `POST /auth/logout`, `GET /auth/me`.
- `auth.py`: argon2 password hashing, server-side sessions, `current_user` dependency, cookie helpers, `require_trusted_origin`. The cookie holds a random token; only its SHA-256 is stored in `auth_sessions`.
- `models.py`: pydantic request/response models (`SignupRequest`, `LoginRequest`, `UserOut`).
- `schema.py`: SQLAlchemy `User`, `AuthSession`. Source of truth for the DB.
- `config.py`: `Settings` (`database_url` and `trusted_origin` required; `session_ttl_days`, `cookie_secure`, `cookie_domain`). Env var name is the upper-cased field.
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

- `tests/test_models.py`: pure, no DB.
- `tests/test_auth.py`: needs `DATABASE_URL`, skipped otherwise. The fixture runs migrations and **deletes every row in `users`**. Never point it at a database with data you want.
- Run: `uv run ruff check . && uv run pytest` from the repo root.

### Docker

Image runs as `nobody` with the venv on `PATH`. Default command is `uvicorn --factory backend.api:create_app`; `migrate` overrides `command` in compose.
