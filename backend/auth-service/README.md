# auth-service

Backend-only email + password auth for a family of apps on one parent domain. One session cookie (`Domain=COOKIE_DOMAIN`) is valid on every subdomain. The login and signup pages live in the main-domain site (`../portfolio`) and call this API from the browser; other apps ask `GET /auth/me` who the user is.

API: `POST /auth/signup`, `POST /auth/login`, `POST /auth/logout`, `GET /auth/me`, `GET /.well-known/jwks.json`, `GET /healthz`. Served on http://auth.localtest.me:8081 locally (`localtest.me` and its subdomains resolve to 127.0.0.1, and cookies ignore ports).

## Run

From the repo root: `make` (see the root README). In production set `TRUSTED_ORIGIN` (the origin serving the login pages), `COOKIE_DOMAIN` (your parent domain with a leading dot), `COOKIE_SECURE=true` and a real `JWT_PRIVATE_KEY_B64`.

## Roles

Per app: `user_app_roles(user_id, app, role)`. A new user has no roles. Grant one by hand: `INSERT INTO user_app_roles (user_id, app, role) VALUES ('<user id>', 'timeline', 'friend');`.

## Test

    uv sync && uv run ruff check . && uv run pytest   # DB tests need DATABASE_URL=postgresql+psycopg://...

Never point `DATABASE_URL` at a database with data you want: the auth tests delete every row in `users`.
