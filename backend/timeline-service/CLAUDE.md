# timeline-service

Backend-only API for the life timeline in `../portfolio`. Postgres 17 holds the events; users and roles come from `../auth-service`. Commands and run steps are in `README.md`; do not duplicate them here.

## Architecture

    browser (portfolio /timeline, static) ── CORS + credentials ──> timeline-api (FastAPI :8000) ─> Postgres 17 (own database)
    timeline-api ── GET /auth/me + forwarded Cookie ──> auth-api (http://auth-api:8000 on auth-net)

- This service owns `timeline_events`. It never reads the auth database: it forwards the browser's `Cookie` header to `GET /auth/me` and trusts the returned `role`.
- Roles: `friend` reads, `admin` reads and writes. Anything else gets `403`; no session gets `401`; an unreachable auth-service gets `502`.
- The session cookie is set by auth-service with `Domain=COOKIE_DOMAIN`, so the browser sends it here when this service is on a subdomain of the same parent domain.

## Rules

- Every state-changing route depends on `require_admin` and `require_trusted_origin`. CORS allows credentials for `TRUSTED_ORIGIN` only.
- Schema source of truth is `src/backend/schema.py`; every schema change needs an Alembic migration (zero-padded ids, correct `downgrade()`).
- Config is env vars only: `DATABASE_URL`, `TRUSTED_ORIGIN`, `AUTH_INTERNAL_URL`. A new variable goes in `.env.example`, `docker-compose.yml`, and `config.py`.
- A new dependency, external network call, or CI change needs approval first.

## Backend

Python 3.13, FastAPI, SQLAlchemy 2 (sync, psycopg 3), Alembic, pydantic-settings, httpx. Managed with `uv`; lint is `ruff` (line length 100).

### Layout (`src/backend/`)

- `api.py`: `create_app()` factory, routes, year grouping.
- `auth.py`: `current_user` (calls auth-service), `require_viewer`, `require_admin`, `require_trusted_origin`.
- `models.py`: pydantic shapes (`UserOut`, `EventIn`, `EventOut`, `YearOut`).
- `schema.py`: SQLAlchemy `TimelineEvent`. `config.py`, `db.py`, `migrate.py`: as in auth-service.

### Conventions

Same as `../auth-service/CLAUDE.md` (Structure and Tests sections): function and file size limits, no comments, typed signatures, pydantic for known shapes, raise on failure.

### Tests

- `tests/test_models.py`, `tests/test_auth.py`: no DB.
- `tests/test_api.py`: needs `DATABASE_URL`, skipped otherwise. The fixture runs migrations and **deletes every row in `timeline_events`**. Never point it at a database with data you want.
- Run: `uv run ruff check . && uv run pytest`.
