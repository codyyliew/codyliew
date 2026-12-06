@AGENTS.md

# web

Next.js 16 (App Router, `src/app/`), React 19, TypeScript, pnpm. Routes: `/` (compose form) and `/history` (the signed-in user's letters: status, 30-minute seal countdown, edit, cancel). The header profile icon links to `/history`. API calls live in `src/lib/letters-api.ts` (browser to letters-api, `credentials: "include"`). Every page route is gated by `src/proxy.ts`, which calls the auth service and redirects signed-out visitors to its login page (fails closed with 503 if auth is down).

## Rules

- Next 16 differs from older versions. Read the matching guide in `node_modules/next/dist/docs/` before writing Next-specific code (see `AGENTS.md`). `next.config.ts` enables `output: "standalone"`, `cacheComponents` and `partialPrefetching`; the Dockerfile depends on `standalone`, so do not remove it.
- The API is a separate origin on its own port (host `8001`); there is no proxy in front of both. Its base URL is `NEXT_PUBLIC_LETTERS_API_URL` (build-time, compose build arg); the API allows CORS for `LETTERS_TRUSTED_ORIGIN`. Do not hardcode a host or port. Request shape for `POST /letters`: `recipient` (email), `subject` (1-200 chars, one line), `body` (1-20,000 chars), `deliver_at` (ISO datetime with UTC offset, in the future), `timezone` (IANA name). Source: `../../backend/future-letter/src/backend/models.py`.
- `pnpm-lock.yaml` and `pnpm-workspace.yaml` live here, not at the repo root. Run pnpm from this directory. Dependency changes need approval.
- `AUTH_INTERNAL_URL` (server-to-server, `http://auth-api:8000` on the root compose network) and `LOGIN_BASE_URL` (origin of the login pages, i.e. `../portfolio`; browser redirect target) are read at request time in `proxy.ts`. A `proxy.ts` check is a redirect for UX, not authorization: the API verifies the `access` cookie itself.
- Static assets and icons go in `public/`. `public/logo.png` is the round logo shown on the page; `public/icon.png` is the bottle-only app icon (`icons` in `layout.tsx`).

## Structure

- Routes, layouts and route-only components live under `src/app/`. Shared components go in `src/components/`, one component per file, `PascalCase.tsx`.
- Server components by default. Add `"use client"` only to the smallest component that needs state, effects or browser APIs.
- Styling is `globals.css` only until a second styling need appears. Do not add a CSS framework or CSS-in-JS without approval.
- Images: use `next/image` with explicit `width`/`height` and a meaningful `alt` (`alt=""` only for decorative). Files in `public/` are `kebab-case`, PNG/SVG/WebP, under 200 KB.
- Every `/path` referenced from code (`src`, `icons`) must exist in `public/` in the same commit. Check with `ls public` before committing.
- Limits: a function or component is at most 40 lines, a file at most 300 lines, a component takes at most 5 props, block nesting at most 3 levels. Over a limit, extract a named component or helper.
- Names say what the thing is or does: full words, no single-letter names (except loop indices), no vague names (`data`, `info`, `tmp`, `handle`, `stuff`). Components are `PascalCase` nouns, functions and variables `camelCase`, hooks `useXxx`, booleans read as questions (`isSending`), event handlers `onXxx` (props) or `handleXxx` (definitions), constants `UPPER_SNAKE`.
- No comments, ever: no `//` or `/* */` comments, no JSDoc, no commented-out code. Express intent with names, types and small components. Delete a comment you find in code you touch. Exceptions: tool directives (`// @ts-expect-error`, `// eslint-disable-next-line`, `"use client"`) and generated files.
- ESLint enforces file length, function length, params and block depth (`eslint.config.mjs`). It does not enforce comments or naming; those are on you.
- Components and helpers take typed props/returns. No `any`; model API payloads as TypeScript types.

## Checks

`pnpm lint && pnpm build` (the CI gate). There are no unit tests yet. For UI changes, verify in a browser through the compose stack at `http://letters.localtest.me:3001`.

## Docker

Multi-stage build; runtime is `node server.js` from the standalone output as user `node` on port 3000. Dev overlay runs `pnpm dev` in `node:22-alpine` with `node_modules` and `.next` as named volumes.
