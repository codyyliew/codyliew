# backend

Python 3.13, FastAPI, SQLAlchemy 2 (sync, psycopg 3), Alembic, pydantic-settings. Managed with `uv`; lint is `ruff` (line length 100).

## Layout (`src/backend/`)

- `api.py`: `create_app()` factory (CORS for `TRUSTED_ORIGIN` with credentials). Engine is created in `lifespan` and stored on `app.state`. Routes: `GET /healthz`, `GET /letters` (the caller's own letters, newest first, each with `editable_until`), `POST /letters` (needs login, sets `owner_id`), `PUT /letters/{id}` and `DELETE /letters/{id}`. The last two work only while the letter is `pending` and within `EDIT_GRACE` (30 minutes from `created_at`); the id is the credential, not the login; 404 unknown id, 409 sealed.
- `auth.py`: `current_user` verifies the `access` cookie (EdDSA JWT) locally with the JWKS from `AUTH_INTERNAL_URL`; `require_trusted_origin` guards `POST`. Same as `../timeline-service`. `letters.owner_id` is the token `sub`; it is null for letters created before accounts.
- `models.py`: pydantic request/response models and validation (`LetterCreate`, `LetterCreated`).
- `schema.py`: SQLAlchemy `Letter` table. Source of truth for the DB.
- `scheduler.py`: loop; claims due `pending` rows with `FOR UPDATE SKIP LOCKED`, publishes their ids to RabbitMQ, then sets `queued` in the same transaction (a failed publish rolls back to `pending`).
- `worker.py`: RabbitMQ consumer (`prefetch_count=1`). `deliver` locks the letter row, skips it unless it is `queued` (redelivery is safe), calls `send_email` (stdlib `smtplib`) and sets `sent`. On exception it increments `attempts`, publishes a retry, and at `max_attempts` sets `failed` and nacks the message to the dead-letter queue. Ack or nack happens after the commit.
- `broker.py`: the only module that speaks AMQP (`pika`, blocking). Queues on the default exchange: `letters.send` (work, dead-letters to `letters.dead`), `letters.retry.<ms>` (one per delay, `x-message-ttl`, dead-letters back to `letters.send`), `letters.dead`. Delay is `RETRY_BASE_SECONDS * 2^(attempt-1)`. Publisher confirms are on and messages are persistent.
- `config.py`: `Settings` (`database_url`, `trusted_origin`, `auth_internal_url` required; `jwt_issuer`; `scheduler_interval_seconds`, `batch_size`, `max_attempts`). Env var name is the upper-cased field. `BrokerSettings` (`rabbitmq_url` required; `retry_base_seconds`) is loaded by the scheduler and worker only. `SmtpSettings` (`smtp_host`, `smtp_from` required; `smtp_port`, `smtp_user`, `smtp_password`, `smtp_starttls`) is loaded by the worker only.
- `db.py`: `make_engine()`. `migrate.py`: runs `alembic upgrade head`.
- `migrations/versions/`: Alembic revisions, ids are zero-padded sequence (`0001`).

## Rules

- Postgres is the source of truth and RabbitMQ only carries letter ids. The scheduler claims with `with_for_update(skip_locked=True)`; the worker locks one row with a plain `with_for_update()` so it waits for the scheduler's commit instead of skipping. Do not add another claim pattern.
- Delivery is at-least-once: a crash after the SMTP send but before the commit resends. Anything that consumes a message must check the row status first.
- Changing a queue's arguments makes RabbitMQ reject the redeclare (`PRECONDITION_FAILED`); retry queues avoid this by putting the delay in the name. Changing `letters.send` or `letters.dead` means deleting them first.
- All timestamps are timezone-aware (`DateTime(timezone=True)`); `deliver_at` must carry a UTC offset and be in the future (validated in `models.py`). `timezone` is the user's IANA zone, stored for display, not used for scheduling.
- Request/response shapes are pydantic models. Do not return bare dicts except trivial health payloads.
- Schema change: edit `schema.py`, then `uv run alembic revision --autogenerate -m "..."`, review the generated file (partial indexes and the check constraint are easy to lose), keep `downgrade()` correct.
- `send_email` in `worker.py` is the only place that should call an email provider. It speaks SMTP; dev uses Mailpit (inbox at `http://localhost:8025`). A non-SMTP provider is a new dependency and external network call: ask first.

## Structure

- A new module is justified only by a new responsibility (a new process, a new external system). Otherwise extend the module that owns the concern in Layout above.
- Limits: a function is at most 40 lines, a file at most 300 lines, a function takes at most 5 parameters, block nesting at most 3 levels. Over a limit, extract a named function; split a file only along a new responsibility.
- Names say what the thing is or does: full words, no single-letter names (except loop indices and comprehension variables), no vague names (`data`, `info`, `tmp`, `handle`, `process`). Functions are verb phrases (`claim_due_letters`), booleans read as questions (`is_due`), constants are `UPPER_SNAKE`, modules and functions are `snake_case`, classes `PascalCase`.
- No comments, ever: no `#` comments, no docstrings, no commented-out code. Express intent with names, types and small functions. Delete a comment you find in code you touch. Exceptions: tool pragmas (`# type: ignore[...]`, `# noqa: ...`) and generated Alembic files in `migrations/`.
- Ruff enforces the parameter, statement, complexity and commented-out-code limits (`pyproject.toml`). It does not enforce file length, comments or naming; those are on you.
- Raise on failure; do not return `None` or error dicts. API errors use `HTTPException` with a specific status. Loops catch per-row, never around the whole batch, so one bad row cannot stall the rest.
- Type every function signature. Known-shape data is a pydantic model or dataclass.

## Tests

- `tests/test_models.py`, `tests/test_auth.py`, `tests/test_worker.py`: pure, no DB or broker.
- `tests/test_broker.py`: needs `RABBITMQ_URL`, skipped otherwise. It **purges** `letters.send`, `letters.dead` and a retry queue; point it at a throwaway vhost.
- `tests/test_flow.py`: needs `DATABASE_URL`, skipped otherwise. The fixture runs migrations and **deletes every row in `letters`**. Never point it at a database with data you want.
- Run: `uv run ruff check . && uv run pytest` from this directory.

## Docker

Image runs as `nobody` with the venv on `PATH`. Default command is uvicorn with `--factory backend.api:create_app`; scheduler/worker/migrate override `command` in compose. In dev overlay, source is mounted at `/app/src` with `PYTHONPATH=/app/src`.
