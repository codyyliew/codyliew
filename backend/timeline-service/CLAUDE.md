# timeline-service

Backend-only API for the life timeline in `../../frontend/portfolio`. Identity and roles come from the `access` JWT issued by `../auth-service`.

## Flow

    browser (portfolio /timeline) ── CORS + credentials ──> timeline-api (FastAPI :8000) ─> Postgres `timeline`
    timeline-api ── GET /.well-known/jwks.json (cached) ──> auth-api (http://auth-api:8000)

    request ─> verify `access` locally ─> role for app `timeline`?
                 ├─ friend ─> read
                 ├─ admin  ─> read + write
                 └─ other or none ─> 403      (no valid token 401, JWKS unreachable 502)

- Owns `timeline_events`. It never reads the auth database and never calls `/auth/me`.
- A role change reaches the token when auth-service re-issues it (next `/auth/me`, at most one access-token lifetime). A logout does not revoke an access token before it expires.

## Rules

- Every state-changing route depends on `require_admin` and `require_trusted_origin`. CORS allows credentials for `TRUSTED_ORIGIN` only.
- Schema source of truth is `src/backend/schema.py`; a change goes through the `db-change` skill.
- `tests/test_api.py` **deletes every row in `timeline_events`**. Never point `DATABASE_URL` at a database with data you want.
