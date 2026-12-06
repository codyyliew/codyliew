# AGENTS.md

`CLAUDE.md` is the source of truth for every coding agent in this repo (Codex, Cursor, Grok Build, Antigravity, Claude Code). Read, in order:

1. `CLAUDE.md` at the root, then the `CLAUDE.md` nearest the files you touch; the nearest one wins.
2. `.claude/rules/engineering.md` and `.claude/rules/preferences.md`.
3. `.claude/agent-worker.md` when you run as a subagent or without a user.

Skills live in `.claude/skills/<name>/SKILL.md`; `.agents/skills` links to the same folder. Where a skill names a Claude Code tool (`Agent`, `AskUserQuestion`, `Skill`, Claude in Chrome), use your own equivalent, or say the step was skipped.

Do not add rules here; change `CLAUDE.md` or `.claude/rules/` so every agent gets them.
