@AGENTS.md

# future-letter web

Next.js 16 app for composing letters and seeing their history. Routes: `/` (compose) and `/history` (status, 30-minute seal countdown, edit, cancel).

## Flow

    browser ─> letters-web ─> src/proxy.ts ── GET /auth/me + Cookie ──> auth-api (AUTH_INTERNAL_URL)
                                  ├─ signed in  ─> page
                                  ├─ signed out ─> redirect to LOGIN_BASE_URL (portfolio login)
                                  └─ auth down  ─> 503 (fails closed)
    page (browser) ── fetch, credentials: include ──> letters-api (NEXT_PUBLIC_LETTERS_API_URL, letters-api.localtest.me)

- The `proxy.ts` check is a redirect for UX, not authorization: letters-api verifies the `access` cookie itself.
- The API is a separate origin. Traefik routes both hosts but does not join them under one origin, so CORS and the `Origin` check still apply; `proxy.ts` reads the scheme from Traefik's `x-forwarded-proto`. The request shape is owned by `../../backend/future-letter/src/backend/models.py`.

## Rules

- Next 16 differs from older versions: read the matching guide in `node_modules/next/dist/docs/` first (see `AGENTS.md`). The Dockerfile depends on `output: "standalone"` in `next.config.ts`.
- `NEXT_PUBLIC_LETTERS_API_URL` is build-time (a compose build arg); `AUTH_INTERNAL_URL` and `LOGIN_BASE_URL` are read at request time. Never hardcode a host or port.
- Run pnpm from this directory (`pnpm-lock.yaml` lives here). Dependency changes need approval.
- Server components by default; `"use client"` only on the smallest component that needs it. Styling is `globals.css` only; no CSS framework without approval.
- Every `/path` referenced from code must exist in `public/` in the same commit.
- Checks: `pnpm lint && pnpm build`. Verify UI changes in a browser on the compose stack at `http://letters.localtest.me`.
