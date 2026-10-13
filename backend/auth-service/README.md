# auth-service

Backend-only email + password auth for a family of apps on one parent domain. One session cookie (`Domain=COOKIE_DOMAIN`) is valid on every subdomain. The login and signup pages live in the main-domain site (`../portfolio`) and call this API from the browser; other apps ask `GET /auth/me` who the user is.

API: `POST /auth/signup`, `POST /auth/login`, `POST /auth/logout`, `GET /auth/me`, `GET /healthz`. Served on http://auth.localtest.me:8081 locally (`localtest.me` and its subdomains resolve to 127.0.0.1, and cookies ignore ports).

## Run

    docker network create auth-net        # once, shared with consumer stacks
    cp .env.example .env                  # set POSTGRES_PASSWORD
    docker compose up --build

In production set `TRUSTED_ORIGIN` (the origin serving the login pages), `COOKIE_DOMAIN` (your parent domain with a leading dot) and `COOKIE_SECURE=true`.

## Roles

`users.role` is `member` by default and is returned by `GET /auth/me`. Consumers decide what a role allows (`../timeline-service` uses `friend` and `admin`). Set it by hand: `UPDATE users SET role = 'friend' WHERE email = '...';`.

## Consumers

- Browser pages (portfolio): `fetch(AUTH_API_URL + "/auth/login", { method: "POST", credentials: "include", ... })`. Only `TRUSTED_ORIGIN` is allowed by CORS.
- Servers (future-letter): forward the browser's `Cookie` header to `GET http://auth-api:8000/auth/me` (join `auth-net`). `200` returns `{id, email, role}`; `401` means redirect the user to the login page.

## Test

    uv sync && uv run ruff check . && uv run pytest   # DB tests need DATABASE_URL=postgresql+psycopg://...

Never point `DATABASE_URL` at a database with data you want: the auth tests delete every row in `users`.
