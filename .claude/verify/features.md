# Feature map

## Setup
- Stack: root `docker-compose.yml` + `docker-compose.dev.yml` overlay (see `README.md`). Dev overlay hot-reloads letters api/scheduler/worker from `backend/future-letter/src`; `letters-migrate` runs from its built image, so mount `backend/future-letter/migrations` to apply a new revision.
- Web: future-letter `http://letters.localtest.me:3001`, portfolio (login pages) per `README.md`. Pages need a signed-in session; drive with Claude in Chrome using the user's session.
- Email: Mailpit inbox `http://localhost:8025` (API `/api/v1/messages`).
- Flow tests: `backend/future-letter` `uv run pytest` with `DATABASE_URL` pointing at a scratch database (the fixture deletes every row in `letters`).

## Compose letter
- surfaces: web, api
- code: frontend/future-letter/src/components/ComposeForm.tsx, frontend/future-letter/src/lib/use-letter-form.ts, frontend/future-letter/src/lib/letters-api.ts, backend/future-letter/src/backend/api.py, backend/future-letter/src/backend/models.py
- web: / → To, Subject (prefilled "A letter from your past self"), Deliver on (or 1/3/5/10 year pick), Letter → Seal & schedule
- proof: redirects to /history with the new card on top showing recipient, subject, body, "Seals in 30:00"
- edge: blank-only subject shows "subject must not be blank"; subject input capped at 200 chars; POST without cookie → 401
- tests: backend/future-letter/tests/test_models.py, tests/test_flow.py
- smoke: yes

## Letter history, edit, cancel
- surfaces: web, api
- code: frontend/future-letter/src/app/history/, frontend/future-letter/src/components/LetterRow.tsx, frontend/future-letter/src/components/LetterActions.tsx, backend/future-letter/src/backend/api.py
- web: /history → card Edit → change fields → Save changes; card Cancel letter → Yes, cancel
- proof: edited values show on the card after save; cancelled card disappears after reload; no console errors
- edge: sealed after 30 minutes (no Edit/Cancel); long subject wraps inside the card
- tests: backend/future-letter/tests/test_flow.py
- smoke: yes

## Deliver letter by email
- surfaces: scheduler, RabbitMQ, worker
- code: backend/future-letter/src/backend/scheduler.py, backend/future-letter/src/backend/broker.py, backend/future-letter/src/backend/worker.py, backend/future-letter/src/backend/config.py
- drive: set a letter's `deliver_at` in the past in db `letters`; scheduler publishes its id to `letters.send` and sets `queued`, worker consumes and sends
- proof: row `status = sent`; Mailpit message to the recipient with the letter's subject; RabbitMQ UI `http://localhost:15672` shows `letters.send` drained
- edge: SMTP down → `attempts` increments and the id waits in `letters.retry.<ms>` (30s, 60s, 120s, 240s), then returns; at MAX_ATTEMPTS row is `failed` and the message is in `letters.dead`; RabbitMQ down → scheduler errors and the letter stays `pending`
- tests: backend/future-letter/tests/test_worker.py, tests/test_flow.py, tests/test_broker.py (needs `RABBITMQ_URL`, purges queues)
- smoke: yes
