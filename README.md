# codyliew

Monorepo for the main site and its backend services. Each service owns its own database; they talk over HTTP.

| Path | What | Local URL |
|---|---|---|
| `frontend/portfolio` | Main site (Next.js static export): portfolio, login, signup, timeline | http://localtest.me |
| `frontend/future-letter` | Future-letter web (Next.js) | http://letters.localtest.me |
| `backend/auth-service` | Email + password auth, sessions, JWT issuing, per-app roles | http://auth.localtest.me |
| `backend/timeline-service` | Life timeline API (friends read, admins write) | http://timeline.localtest.me |
| `backend/future-letter` | Future-letter API, scheduler, worker | http://letters-api.localtest.me |

One Postgres container (`infra/postgres/init.sh`) hosts a separate database and role per backend: `auth`, `timeline`, `letters`.

RabbitMQ carries future-letter deliveries. In dev its management UI is at http://localhost:15672 (user `letters`, password `RABBITMQ_PASSWORD` from `.env`).

## Run

    make              # dev: creates .env, generates the JWT key, builds, starts with hot reload
    make up           # same without the dev overlay
    make down
    make logs
    make ps

Traefik serves every app: it listens on loopback port 80, IPv4 and IPv6 (which must be free) and routes by hostname, so apps publish no ports. Hostnames use `localtest.me` (it and its subdomains resolve to 127.0.0.1 and ::1): site http://localtest.me, letters http://letters.localtest.me, auth http://auth.localtest.me, timeline http://timeline.localtest.me, letters API http://letters-api.localtest.me, Traefik dashboard (`make dev` only) http://traefik.localtest.me/dashboard/. A `.env` from before the proxy still holds `:port` URLs: copy the URL values from `.env.example`.

Edit `.env` after the first run if you want real passwords. The database passwords are only read when the Postgres volume is first created.

## Roles

Roles are per app: `user_app_roles(user_id, app, role)` in the auth database. Grant one by hand:

    docker compose exec postgres psql -U postgres -d auth -c \
      "INSERT INTO user_app_roles (user_id, app, role) SELECT id, 'timeline', 'admin' FROM users WHERE email = 'you@example.com' ON CONFLICT (user_id, app) DO UPDATE SET role = EXCLUDED.role;"

The change reaches the user's access token on their next `/auth/me` call (the portfolio makes one on every page load).

## Tests

Each service documents its own checks in its README or CLAUDE.md. Backend tests need `DATABASE_URL` pointing at a throwaway database: they delete rows. Enable the pre-push hook once per clone:

    git config core.hooksPath .githooks
