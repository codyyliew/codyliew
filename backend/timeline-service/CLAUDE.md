# timeline-service

Backend-only API for the life timeline in `../../frontend/portfolio`. Postgres 17 holds the events; identity and roles come from the `access` JWT issued by `../auth-service`. Commands and run steps are in `README.md`; do not duplicate them here.

## Architecture

    browser (portfolio /timeline, static) ── CORS + credentials ──> timeline-api (FastAPI :8000) ─> Postgres 17 (own database)
    timeline-api ── GET /.well-known/jwks.json (cached) ──> auth-api (http://auth-api:8000)

- This service owns `timeline_events`. It never reads the auth database and never calls `/auth/me`: it verifies the `access` cookie (EdDSA JWT) locally with the public key from the auth-service JWKS, and trusts the `roles` claim for app `timeline`.
- Roles for app `timeline`: `friend` reads, `admin` reads and writes. Any other or missing role gets `403`; no valid token gets `401`; an unreachable auth-service (JWKS fetch) gets `502`.
- A role change reaches the token when auth-service re-issues it (next `/auth/me`, at most one access-token lifetime). A logout does not revoke an access token before it expires.

## Rules

- Every state-changing route depends on `require_admin` and `require_trusted_origin`. CORS allows credentials for `TRUSTED_ORIGIN` only.
- Schema source of truth is `src/backend/schema.py`; every schema change needs an Alembic migration (zero-padded ids, correct `downgrade()`).
- Config is env vars only: `DATABASE_URL`, `TRUSTED_ORIGIN`, `AUTH_INTERNAL_URL`, `JWT_ISSUER` (default `auth-service`). A new variable goes in the root `.env.example`, the root `docker-compose.yml`, and `config.py`.
- A new dependency, external network call, or CI change needs approval first.

## Backend

Python 3.13, FastAPI, SQLAlchemy 2 (sync, psycopg 3), Alembic, pydantic-settings, PyJWT. Managed with `uv`; lint is `ruff` (line length 100).

### Layout (`src/backend/`)

- `api.py`: `create_app()` factory, routes, year grouping.
- `auth.py`: `current_user` (verifies the JWT), `require_viewer`, `require_admin`, `require_trusted_origin`.
- `models.py`: pydantic shapes (`UserOut`, `EventIn`, `EventOut`, `YearOut`).
- `schema.py`: SQLAlchemy `TimelineEvent`. `config.py`, `db.py`, `migrate.py`: as in auth-service.

### Conventions

Same as `../auth-service/CLAUDE.md` (Structure and Tests sections): function and file size limits, no comments, typed signatures, pydantic for known shapes, raise on failure.

### Tests

- `tests/test_models.py`, `tests/test_auth.py`: no DB.
- `tests/test_api.py`: needs `DATABASE_URL`, skipped otherwise. The fixture runs migrations and **deletes every row in `timeline_events`**. Never point it at a database with data you want.
- Run: `uv run ruff check . && uv run pytest`.
