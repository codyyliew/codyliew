@AGENTS.md

# web

Next.js 16 (App Router, `src/app/`), React 19, TypeScript, pnpm. Currently a placeholder landing page (`page.tsx`, `layout.tsx`, `globals.css`); no API calls yet.

## Rules

- Next 16 differs from older versions. Read the matching guide in `node_modules/next/dist/docs/` before writing Next-specific code (see `AGENTS.md`). `next.config.ts` enables `output: "standalone"`, `cacheComponents` and `partialPrefetching`; the Dockerfile depends on `standalone`, so do not remove it.
- Call the backend with relative URLs `/api/...`. Caddy routes them to the API and strips the prefix. Do not hardcode a host or port. Request shape for `POST /letters`: `recipient` (email), `body` (1-20,000 chars), `deliver_at` (ISO datetime with UTC offset, in the future), `timezone` (IANA name). Source: `services/backend/src/backend/models.py`.
- `pnpm-lock.yaml` and `pnpm-workspace.yaml` live here, not at the repo root. Run pnpm from this directory. Dependency changes need approval.
- Static assets and icons go in `public/`. `public/logo.png` is the round logo shown on the page; `public/icon.png` is the bottle-only app icon (`icons` in `layout.tsx`).

## Checks

`pnpm lint && pnpm build` (the CI gate). There are no unit tests yet. For UI changes, verify in a browser through the compose stack at `http://localhost`.

## Docker

Multi-stage build; runtime is `node server.js` from the standalone output as user `node` on port 3000. Dev overlay runs `pnpm dev` in `node:22-alpine` with `node_modules` and `.next` as named volumes.
