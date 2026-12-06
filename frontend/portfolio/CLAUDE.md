@AGENTS.md

# portfolio

The main site and the login pages for every app. A static Next.js 16 export (`output: "export"`) served by nginx; all data comes from the backends, called from the browser.

## Flow

    browser ─> nginx (static `out/`) ─> pages: /, /projects/<slug>, /off-the-clock, /timeline, /login, /signup, /account
    /login, /signup, /account ── fetch, credentials: include ──> auth-api      (NEXT_PUBLIC_AUTH_API_URL)
    /timeline                 ── fetch, credentials: include ──> timeline-api  (NEXT_PUBLIC_TIMELINE_API_URL)
    /login?next=<url> ─> sign in ─> <url> if it is a local path or on NEXT_PUBLIC_TRUSTED_REDIRECT_DOMAIN, else /

- No server code runs here: no route handlers, middleware or server actions. Anything that needs a secret or a server belongs in a backend.
- Its origin is the auth-service `TRUSTED_ORIGIN`, so the auth cookies it receives are shared with every app on `COOKIE_DOMAIN`.

## Rules

- Next 16 differs from older versions: read the matching guide in `node_modules/next/dist/docs/` first (see `AGENTS.md`).
- Every `NEXT_PUBLIC_*` value is baked in at build time; a missing API URL throws instead of guessing a host.
- Hiding a tab is UX only: the backend decides access from the `access` cookie's roles.
- Run pnpm from this directory. Dependency changes need approval.
- Checks: `pnpm lint && pnpm build`. Verify UI changes in a browser on the compose stack.
