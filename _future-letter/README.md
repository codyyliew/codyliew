# future-letter

Send a letter to your future self. Monorepo, run together with Docker Compose.

| Path | What |
|---|---|
| `apps/web` | Next.js frontend |
| `services/backend` | FastAPI API, scheduler, worker (one image, three commands) |

## Run

    cp .env.example .env   # set POSTGRES_PASSWORD
    docker compose up --build

Web at http://letters.localtest.me:3001, API at http://letters.localtest.me:8001 (`/healthz`, `POST /letters`). Host ports 3000 and 8000 are left free for the portfolio and auth. TLS is not handled here; terminate it in Cloudflare and point each hostname at its port.

Sign-in is a separate backend service, `../auth-service` (API only); the login pages live in `../portfolio`. Start auth first, since this stack joins its `auth-net` network:

    docker network create auth-net   # once
    cd ../auth-service && docker compose up -d

Signed-out visitors are redirected to `LOGIN_BASE_URL/login` (the portfolio) and back; the session cookie is shared across `*.localtest.me`.

Hot reload (api, scheduler, worker, web), source is bind-mounted:

    docker compose -f docker-compose.yml -f docker-compose.dev.yml up

## Flow

`POST /letters` inserts `pending` → scheduler claims due rows (`FOR UPDATE SKIP LOCKED`) as `queued` →
worker claims `queued` rows the same way and sends (email is a log stub for now) → `sent`.

## Migrations

SQLAlchemy models live in `services/backend/src/backend/schema.py`; schema changes go through Alembic:

    cd services/backend && uv run alembic revision --autogenerate -m "what changed"

The `migrate` compose service runs `alembic upgrade head` before the other services start.

## Test

    cd services/backend && uv sync && uv run ruff check . && uv run pytest   # DB tests need DATABASE_URL=postgresql+psycopg://...
    cd apps/web && pnpm install && pnpm lint && pnpm build

Pre-push hook (runs backend ruff and web lint before every push), enable once per clone:

    git config core.hooksPath .githooks
