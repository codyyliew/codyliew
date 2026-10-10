# future-letter

Monorepo: send a letter to your future self. Commands, run and test steps are in `README.md`; do not duplicate them here.

## Architecture

    caddy ─ /api/* (prefix stripped) ─> api (FastAPI :8000) ─┐
          └ everything else ──────────> web (Next.js :3000)  │
                                                              v
    scheduler (pending -> queued) ─> Postgres 17 <─ worker (queued -> sent/failed)

- `services/backend` builds one image; `api`, `scheduler`, `worker`, `migrate` are the same image with different commands.
- `web` does not call the API yet. Both are reached only through Caddy (`infra/Caddyfile`).
- Postgres is the only shared state and the only queue. No broker.
- `migrate` must complete before api/scheduler/worker start (compose `depends_on`).

## Cross-service rules

- API routes have no `/api` prefix. Caddy's `handle_path` strips it. Browser URL `/api/letters` is `POST /letters` in the backend.
- Schema source of truth is `services/backend/src/backend/schema.py`. Every schema change needs an Alembic migration.
- Letter lifecycle `pending -> queued -> sent | failed` is enforced by a DB check constraint and by the scheduler and worker. Changing a status touches `schema.py`, a migration, scheduler, worker, tests.
- Config is env vars only. `.env` is gitignored, `.env.example` is the template. A new variable goes in `.env.example`, the compose files, and the service's `config.py`.
- CI (`.github/workflows/ci.yml`) runs backend ruff + pytest against Postgres, web lint + build, and linux/arm64 image builds. Keep both Dockerfiles buildable for arm64.
- `docker-compose.dev.yml` is an overlay (bind mounts, hot reload), not a standalone file.

## Service guides

- `services/backend/CLAUDE.md`
- `apps/web/CLAUDE.md`
