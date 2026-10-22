# backend

Python 3.13, FastAPI, SQLAlchemy 2 (sync, psycopg 3), Alembic, pydantic-settings. Managed with `uv`; lint is `ruff` (line length 100).

## Layout (`src/backend/`)

- `api.py`: FastAPI app. Engine is created in `lifespan` and stored on `app.state`. Routes: `GET /healthz`, `POST /letters`, `PUT /letters/{id}` and `DELETE /letters/{id}`. The last two work only while the letter is `pending` and within `EDIT_GRACE` (30 minutes from `created_at`); the id is the only credential; 404 unknown id, 409 sealed.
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

## Structure

- A new module is justified only by a new responsibility (a new process, a new external system). Otherwise extend the module that owns the concern in Layout above.
- Limits: a function is at most 40 lines, a file at most 300 lines, a function takes at most 5 parameters, block nesting at most 3 levels. Over a limit, extract a named function; split a file only along a new responsibility.
- Names say what the thing is or does: full words, no single-letter names (except loop indices and comprehension variables), no vague names (`data`, `info`, `tmp`, `handle`, `process`). Functions are verb phrases (`claim_due_letters`), booleans read as questions (`is_due`), constants are `UPPER_SNAKE`, modules and functions are `snake_case`, classes `PascalCase`.
- No comments, ever: no `#` comments, no docstrings, no commented-out code. Express intent with names, types and small functions. Delete a comment you find in code you touch. Exceptions: tool pragmas (`# type: ignore[...]`, `# noqa: ...`) and generated Alembic files in `migrations/`.
- Ruff enforces the parameter, statement, complexity and commented-out-code limits (`pyproject.toml`). It does not enforce file length, comments or naming; those are on you.
- Raise on failure; do not return `None` or error dicts. API errors use `HTTPException` with a specific status. Loops catch per-row, never around the whole batch, so one bad row cannot stall the rest.
- Type every function signature. Known-shape data is a pydantic model or dataclass.

## Tests

- `tests/test_models.py`: pure, no DB.
- `tests/test_flow.py`: needs `DATABASE_URL`, skipped otherwise. The fixture runs migrations and **deletes every row in `letters`**. Never point it at a database with data you want.
- Run: `uv run ruff check . && uv run pytest` from this directory.

## Docker

Image runs as `nobody` with the venv on `PATH`. Default command is uvicorn; scheduler/worker/migrate override `command` in compose. In dev overlay, source is mounted at `/app/src` with `PYTHONPATH=/app/src`.
