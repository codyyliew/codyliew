# future-letter backend

API, scheduler and worker for letters delivered by email on a future date. Postgres is the source of truth; RabbitMQ only carries letter ids.

## Flow

    letters-web ── CORS + `access` cookie ──> letters-api ─> Postgres `letters` (status `pending`)
    letters-scheduler ── claim due `pending` rows (FOR UPDATE SKIP LOCKED) ─> publish ids ─> RabbitMQ `letters.send`
                      └─ set `queued` in the same transaction (a failed publish rolls back)
    letters-worker <── consume `letters.send` ── lock row (FOR UPDATE) ─> SMTP ─> set `sent`
           └─ on error: attempts+1 ─> `letters.retry.<ms>` (TTL) ─> back to `letters.send`
           └─ at max_attempts: set `failed` ─> nack ─> `letters.dead`

    letter status: pending ─> queued ─> sent | failed      (edit or cancel only while pending, within 30 min)

- Owns the `letters` table. Identity comes from the `access` JWT, verified locally with the auth-service JWKS (as in `../timeline-service`); `owner_id` is the token `sub`.
- `broker.py` is the only module that speaks AMQP; `send_email` in `worker.py` is the only place that sends email.

## Rules

- Do not add another claim pattern: the scheduler skips locked rows, the worker waits on its one row so it sees the scheduler's commit.
- Delivery is at-least-once: a crash after the SMTP send but before the commit resends. Anything that consumes a message checks the row status first.
- `PUT`/`DELETE /letters/{id}` work only while the letter is `pending` and within `EDIT_GRACE` (30 minutes from `created_at`); the id is the credential. 404 unknown id, 409 sealed.
- Changing a queue's arguments makes RabbitMQ reject the redeclare (`PRECONDITION_FAILED`). Retry queues put the delay in the name; changing `letters.send` or `letters.dead` means deleting them first.
- Timestamps are timezone-aware. `deliver_at` carries a UTC offset and is in the future; `timezone` (IANA) is for display only, not scheduling.
- Loops catch per row, never around the whole batch, so one bad row cannot stall the rest.
- Email is SMTP (Mailpit in dev, inbox at `http://localhost:8025`). A non-SMTP provider is a dependency and an external call: ask first.
- Schema source of truth is `src/backend/schema.py`; a change goes through the `db-change` skill (the partial indexes and check constraint are easy to lose).
- `tests/test_flow.py` **deletes every row in `letters`**; `tests/test_broker.py` **purges** its queues. Point them at a throwaway database and vhost.
