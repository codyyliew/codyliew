# Rule enforcement ledger

Maintained by `learn-from-review`. One row per rule. Prose-only rows are candidates to move up a level when they repeat.

| Rule | Enforced by (level + path) | Proof it fails | Last repeat |
|---|---|---|---|
| No AI attribution in commits, PRs, issues or comments | hook: `.claude/hooks/no-ai-attribution.py` | — | — |
| Known-shape data typed, never `dict[str, Any]` | hook: `.claude/hooks/typed-payloads.py` (blocks a push adding it in non-test Python; escape `# open-payload: ok <reason>`); prose: `.claude/rules/engineering.md`, `self-review` | blocks a scratch-repo push adding `list[dict[str, Any]]` in `app/models.py` | — |
| Lint and format pass before push | git hook: `.githooks/pre-push`; CI per service in `.github/workflows/` | — | — |
| No tests that only assert a string in prompt/tool text | prose: `.claude/rules/preferences.md`, `test-first`, `self-review` | — | — |
| PR description max ~5 lines | prose: `.claude/rules/preferences.md`, `open-pr` | — | — |
| Verify on the real local stack, recorded as a browser-tab video | prose: `.claude/rules/preferences.md`, `verify` | — | — |
| Never commit or push on `main` | prose: `CLAUDE.md` | — | — |
