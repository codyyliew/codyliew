# auth-service

Backend-only email + password and Google auth for a family of apps on one parent domain. One session cookie (`Domain=COOKIE_DOMAIN`) is valid on every subdomain. The login and signup pages live in the main-domain site (`../portfolio`) and call this API from the browser; other apps ask `GET /auth/me` who the user is.

API: `POST /auth/signup`, `POST /auth/login`, `POST /auth/logout`, `GET /auth/me`, `GET /auth/google/start?next=...`, `GET /auth/google/callback`, `GET /.well-known/jwks.json`, `GET /healthz`. Served on http://auth.localtest.me:8081 locally (`localtest.me` and its subdomains resolve to 127.0.0.1, and cookies ignore ports).

## Run

From the repo root: `make` (see the root README). In production set `TRUSTED_ORIGIN` (the origin serving the login pages), `COOKIE_DOMAIN` (your parent domain with a leading dot), `COOKIE_SECURE=true` and a real `JWT_PRIVATE_KEY_B64`.

## Google sign-in

Create an OAuth client (type "Web application") in Google Cloud Console > APIs & Services > Credentials, add the redirect URI `http://localhost:8081/auth/google/callback`, and put the client id and secret in `.env` as `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET`. While the consent screen is in Testing, add your Google account as a test user. In production set `GOOGLE_REDIRECT_URI` to `https://<auth host>/auth/google/callback` and `AUTH_PUBLIC_URL` to `https://<auth host>`.

## Tokens

- `session` cookie: opaque token, server-side row, 30 days sliding. It is the refresh and logout path.
- `access` cookie: EdDSA JWT with `iss`, `sub`, `email`, `roles` (`{app: role}`), `exp` (15 minutes). `GET /auth/me` re-issues it when missing, past half its life, or stale against the database.
- Verifiers fetch the public key from `/.well-known/jwks.json`. Logout clears both cookies but cannot revoke an access token that was already issued.

## Roles

Per app: `user_app_roles(user_id, app, role)`. A new user has no roles. Grant one by hand: `INSERT INTO user_app_roles (user_id, app, role) VALUES ('<user id>', 'timeline', 'friend');`.

## Consumers

- Browser pages (portfolio): `fetch(AUTH_API_URL + "/auth/login", { method: "POST", credentials: "include", ... })`. Only `TRUSTED_ORIGIN` is allowed by CORS.
- Backends that need roles (timeline-service): verify the `access` cookie with the JWKS.
- Servers that only need identity (future-letter web): forward the browser's `Cookie` header to `GET http://auth-api:8000/auth/me`. `200` returns `{id, email, roles}`; `401` means redirect the user to the login page.

## Test

    uv sync && uv run ruff check . && uv run pytest   # DB tests need DATABASE_URL=postgresql+psycopg://...

Never point `DATABASE_URL` at a database with data you want: the auth tests delete every row in `users`.
