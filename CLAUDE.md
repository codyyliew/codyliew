# codyliew

Monorepo: `frontend/*` (Next.js apps) and `backend/*` (FastAPI services). Commands and run steps are in `README.md`; do not duplicate them here. Each service has its own `CLAUDE.md`; the nearest one wins.

## Architecture

    browser ── portfolio (static) ──┬─ CORS + cookies ─> auth-api     ─> Postgres db `auth`
                                    └─ CORS + cookies ─> timeline-api ─> Postgres db `timeline`
    letters-web ── /auth/me + Cookie ─> auth-api       letters-api/scheduler/worker ─> db `letters`
    letters-scheduler ── publishes due letter ids ─> RabbitMQ `letters.send` ─> letters-worker ─> SMTP
    timeline-api ── verifies the `access` JWT locally with the public key from auth-api `/.well-known/jwks.json`

- One Postgres server, one database and role per backend. A service never reads another service's database; it calls its API or verifies its token.
- `docker-compose.yml` at the root is the only compose file for the stack; `docker-compose.dev.yml` is an overlay (bind mounts, hot reload).
- Auth: `auth-service` sets two cookies on `COOKIE_DOMAIN`: `session` (opaque, server-side, the refresh and logout path) and `access` (EdDSA JWT, 15 minutes, carries `roles` as `{app: role}`). `GET /auth/me` re-issues `access` when it is missing, half-expired, or its roles are stale. Services that need only roles verify `access` themselves; a logout does not revoke an access token before it expires.
- New service: add it under `backend/` or `frontend/`, give it its own database (extend `infra/postgres/init.sh`, a `*_DB_PASSWORD` in `.env.example`), its services in `docker-compose.yml`, and a path-filtered workflow in `.github/workflows/`.

## Rules

- Config is env vars only. `.env` is gitignored; `.env.example` is the template. A new variable goes in `.env.example`, `docker-compose.yml` and the service's `config.py`.
- CI is one workflow per service with `paths:` filters. Keep every Dockerfile buildable for linux/arm64.
- `infra/postgres/init.sh` runs only when the Postgres volume is created. Adding a database later means running its SQL by hand or recreating the volume.
- Dependency changes, CI changes and migrations need approval first.
- Never commit or push on `main`. For any change, create a branch, commit there, push it, and open a PR with `gh pr create`.
