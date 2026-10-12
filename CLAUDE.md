# future-letter

Monorepo: send a letter to your future self. Commands, run and test steps are in `README.md`; do not duplicate them here.

## Architecture

    web (Next.js, host :3001)    api (FastAPI, host :8001) ─┐
                                                            v
    scheduler (pending -> queued) ─> Postgres 17 <─ worker (queued -> sent/failed)

- `services/backend` builds one image; `api`, `scheduler`, `worker`, `migrate` are the same image with different commands.
- `web` does not call this repo's API yet. No reverse proxy: each is published on its own host port, and TLS is terminated outside the stack (Cloudflare).
- Auth is the separate `../auth-service` repo. `apps/web/src/proxy.ts` asks `AUTH_INTERNAL_URL/auth/me` (over the external `auth-net` network) and redirects signed-out visitors to the main-domain login page, `LOGIN_BASE_URL/login?next=...` (`../portfolio`). This repo has no user tables, sessions or login UI.
- Postgres is the only shared state and the only queue. No broker.
- `migrate` must complete before api/scheduler/worker start (compose `depends_on`).

## Cross-service rules

- Schema source of truth is `services/backend/src/backend/schema.py`. Every schema change needs an Alembic migration.
- Letter lifecycle `pending -> queued -> sent | failed` is enforced by a DB check constraint and by the scheduler and worker. Changing a status touches `schema.py`, a migration, scheduler, worker, tests.
- Config is env vars only. `.env` is gitignored, `.env.example` is the template. A new variable goes in `.env.example`, the compose files, and the service's `config.py`.
- CI (`.github/workflows/ci.yml`) runs backend ruff + pytest against Postgres, web lint + build, and linux/arm64 image builds. Keep both Dockerfiles buildable for arm64.
- `docker-compose.dev.yml` is an overlay (bind mounts, hot reload), not a standalone file.

## Service guides

- `services/backend/CLAUDE.md`
- `apps/web/CLAUDE.md`
