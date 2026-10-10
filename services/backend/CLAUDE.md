# backend

Python 3.13, FastAPI, SQLAlchemy 2 (sync, psycopg 3), Alembic, pydantic-settings. Managed with `uv`; lint is `ruff` (line length 100).

## Layout (`src/backend/`)

- `api.py`: FastAPI app. Engine is created in `lifespan` and stored on `app.state`. Routes: `GET /healthz`, `POST /letters`.
- `models.py`: pydantic request/response models and validation (`LetterCreate`, `LetterCreated`).
- `schema.py`: SQLAlchemy `Letter` table. Source of truth for the DB.
- `scheduler.py`: loop; claims due `pending` rows with `FOR UPDATE SKIP LOCKED` and sets `queued`.
- `worker.py`: loop; claims one `queued` row the same way, calls `send_email` (log stub), sets `sent`. On exception it increments `attempts` and sets `failed` at `max_attempts`; otherwise the row stays `queued` and is retried.
- `config.py`: `Settings` (`database_url` required; `scheduler_interval_seconds`, `worker_interval_seconds`, `batch_size`, `max_attempts`). Env var name is the upper-cased field.
- `db.py`: `make_engine()`. `migrate.py`: runs `alembic upgrade head`.
- `migrations/versions/`: Alembic revisions, ids are zero-padded sequence (`0001`).

## Rules

- Claim work with `with_for_update(skip_locked=True)` inside one transaction so multiple scheduler/worker replicas stay safe. Do not add a second claim pattern.
- All timestamps are timezone-aware (`DateTime(timezone=True)`); `deliver_at` must carry a UTC offset and be in the future (validated in `models.py`). `timezone` is the user's IANA zone, stored for display, not used for scheduling.
- Request/response shapes are pydantic models. Do not return bare dicts except trivial health payloads.
- Schema change: edit `schema.py`, then `uv run alembic revision --autogenerate -m "..."`, review the generated file (partial indexes and the check constraint are easy to lose), keep `downgrade()` correct.
- Real email sending replaces `send_email` in `worker.py`. It is the only place that should call an email provider. Adding a provider is a new dependency and external network call: ask first.

## Tests

- `tests/test_models.py`: pure, no DB.
- `tests/test_flow.py`: needs `DATABASE_URL`, skipped otherwise. The fixture runs migrations and **deletes every row in `letters`**. Never point it at a database with data you want.
- Run: `uv run ruff check . && uv run pytest` from this directory.

## Docker

Image runs as `nobody` with the venv on `PATH`. Default command is uvicorn; scheduler/worker/migrate override `command` in compose. In dev overlay, source is mounted at `/app/src` with `PYTHONPATH=/app/src`.
