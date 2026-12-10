# codyliew

Monorepo: `frontend/*` (Next.js apps) and `backend/*` (FastAPI services). Commands and run steps are in `README.md`. Each service has its own `CLAUDE.md`; the nearest one wins. `AGENTS.md` links here, so every coding agent reads the same file; agents other than Claude Code also read `.claude/rules/*.md` and find skills in `.claude/skills/` (also at `.agents/skills/`).

## Architecture

    browser ── Traefik :80 (Host) ─> portfolio, letters-web, auth-api, timeline-api, letters-api
    browser ── portfolio (static) ──┬─ CORS + cookies ─> auth-api     ─> Postgres db `auth`
                                    └─ CORS + cookies ─> timeline-api ─> Postgres db `timeline`
    letters-web ── /auth/me + Cookie ─> auth-api       letters-api/scheduler/worker ─> db `letters`
    letters-scheduler ── publishes due letter ids ─> RabbitMQ `letters.send` ─> letters-worker ─> SMTP
    timeline-api ── verifies the `access` JWT locally with the public key from auth-api `/.well-known/jwks.json`

- One Postgres server, one database and role per backend. A service never reads another service's database; it calls its API or verifies its token.
- Every app hostname is served by Traefik on loopback port 80, routed by `Host` from each service's `traefik.*` labels, limited to this compose project; apps publish no ports (ADR 0002). Dev tool UIs (Mailpit, RabbitMQ) keep their loopback ports.
- `docker-compose.yml` at the root is the only compose file for the stack; `docker-compose.dev.yml` is an overlay (bind mounts, hot reload).
- Auth: `auth-service` sets two cookies on `COOKIE_DOMAIN`: `session` (opaque, server-side, the refresh and logout path) and `access` (EdDSA JWT, 15 minutes, carries `roles` as `{app: role}`). `GET /auth/me` re-issues `access` when it is missing, half-expired, or its roles are stale. Services that need only roles verify `access` themselves; a logout does not revoke an access token before it expires.
- New service: use the `add-service` skill. Schema change: use the `db-change` skill.

## Rules

- Config is env vars only. `.env` is gitignored; `.env.example` is the template. A new variable goes in `.env.example`, `docker-compose.yml` and the service's `config.py`.
- CI is one workflow per service with `paths:` filters. Keep every Dockerfile buildable for linux/arm64.
- `infra/postgres/init.sh` runs only when the Postgres volume is created. Adding a database later means running its SQL by hand or recreating the volume.
- Dependency changes, CI changes and migrations need approval first.
- Never commit or push on `main`. For any change, create a branch, commit there, push it, and open a PR with `gh pr create`.

## Code

- No comments, ever: no `#`, `//` or `/* */` comments, no docstrings or JSDoc, no commented-out code. Say it with names, types and small functions. Allowed: tool directives (`# noqa`, `# type: ignore`, `# open-payload: ok`, `// eslint-disable-next-line`, `// @ts-expect-error`) and generated Alembic files in `migrations/`. Enforced by `scripts/ci/check_python_comments.py` and the ESLint rule `local/no-comments`.
- Limits: a function is at most 40 lines, a file at most 300, at most 5 parameters or props, nesting at most 3 levels. Over a limit, extract a named function or component.
- Names say what the thing is or does, in full words; no vague names (`data`, `info`, `tmp`, `handle`). Functions are verb phrases, booleans read as questions.
- Raise on failure; never return `None` or error dicts for an error. Type every signature. Known-shape data is a pydantic model, dataclass or TypeScript type, never `dict[str, Any]` or `any`.

## Docs

- `docs/adr/` holds decisions only, one ADR per decision: context, the decision, the options rejected and why. Plans, goals and the roadmap are GitHub issues.
- A `README.md` says how to run and operate its service: commands, ports, local URLs, role grants. How the system works goes in `CLAUDE.md`, not here.
- A `CLAUDE.md` gives the big picture of its folder: a flow diagram (a code block with arrows), what it owns, and the rules the code cannot show. No file-by-file layout or function details: read the code for those. At most 60 lines. Enforced by `scripts/ci/check_context_files.py`.
