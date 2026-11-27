# Claude Code Instructions

@AGENTS.md
@docs/workflow.md

## Claude Code Repository Layout

- **Shared Settings & Hooks:** `.claude/settings.json` configures safe command allowlists, `.env` read denials, and cross-platform `PreToolUse` / `PostToolUse` hooks (`scripts/hooks/`).
- **Path-Scoped Rules:** `.claude/rules/` loads domain purity, HTTP transport security, and testing conventions conditionally based on file globs.
- **Project Skills:** Invoke `/plan-course-change`, `/implement-course-change`, or `/review-course-change` from `.claude/skills/`.
- **Isolated Reviewer Subagent:** Delegate pre-merge diff reviews to `.claude/agents/code-reviewer.md` so verification runs in a separate read-only context window.
