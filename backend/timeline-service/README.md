# timeline-service

Backend-only API for the life timeline shown in `../portfolio`. Events are grouped by year. Readable by users with role `friend` or `admin`, writable by `admin`. Identity and roles come from `../auth-service`.

API: `GET /timeline`, `POST /timeline/events`, `PUT /timeline/events/{id}`, `DELETE /timeline/events/{id}`, `GET /healthz`. Served on http://timeline.localtest.me:8083 locally.

## Run

    cp .env.example .env                  # set POSTGRES_PASSWORD
    docker compose up --build

Needs the `auth-net` network and a running auth-service (`docker network create auth-net`, once).

## Roles

Grant roles in the auth-service database: `UPDATE users SET role = 'admin' WHERE email = '...';` (`friend` for read-only).

## Test

    uv sync && uv run ruff check . && uv run pytest   # DB tests need DATABASE_URL=postgresql+psycopg://...

Never point `DATABASE_URL` at a database with data you want: the API tests delete every row in `timeline_events`.
