# timeline-service

Backend-only API for the life timeline shown in `../../frontend/portfolio`. Events are grouped by year. Readable by users with the `timeline` role `friend` or `admin`, writable by `admin`. Identity and roles come from the `access` JWT issued by `../auth-service`.

API: `GET /timeline`, `POST /timeline/events`, `PUT /timeline/events/{id}`, `DELETE /timeline/events/{id}`, `GET /healthz`. Served on http://timeline.localtest.me:8083 locally.

## Run

From the repo root: `make` (see the root README).

## Roles

Grant roles in the auth database, app `timeline` (see `../auth-service/README.md`): `friend` for read-only, `admin` to edit.

## Test

    uv sync && uv run ruff check . && uv run pytest   # DB tests need DATABASE_URL=postgresql+psycopg://...

Never point `DATABASE_URL` at a database with data you want: the API tests delete every row in `timeline_events`.
