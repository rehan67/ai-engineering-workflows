# Plan → Implement → Review

## Hands-On Exercise

Add a course lookup endpoint `GET /courses/:id`:

- **Acceptance Criteria:**
  - An existing course returns `200` with JSON containing `id`, `title`, `capacity`, and `enrolled` count (plus standard `application/json`, `no-store`, and `nosniff` headers).
  - An unknown or malformed course identifier returns `404` without exposing internal state or stack traces.
  - Existing `POST /courses`, `POST /courses/:id/enrollments`, and `GET /health` behaviour remains unchanged.
- This endpoint is intentionally absent so the starter kit provides a realistic, bounded feature task.

## Three-Stage Workflow

1. **Plan (`/plan-course-change`):** Inspect `src/domain/` and `src/http/`, confirm any missing product decisions with the owner, and write an acceptance plan in `docs/plans/` using `.agents/skills/plan-course-change/assets/plan-template.md`.
2. **Implement (`/implement-course-change`):** Add failing behaviour tests in `tests/application.test.ts` first, implement the minimal change while preserving domain purity and HTTP bounds, then run `npm test` and `npm run verify:ai`.
3. **Review (`/review-course-change`):** Audit the complete `git diff` (ideally via the isolated read-only `code-reviewer` subagent) against `.agents/skills/review-course-change/references/review-checklist.md`. Run `npm run format:check`, `npm run verify:ai`, `npm test`, and `npm audit --omit=dev --audit-level=high`, recording real command outputs and remaining limitations.

## Cross-Tool Adapter Map

| Tool                   | Root Context                                    | Scoped Rules                             | Skills / Slash Commands | Hooks & Permissions                 | Reviewer Subagent                       |
| :--------------------- | :---------------------------------------------- | :--------------------------------------- | :---------------------- | :---------------------------------- | :-------------------------------------- |
| **Google Antigravity** | `AGENTS.md`                                     | `.agents/rules/*.md`                     | `.agents/skills/*`      | `.agents/hooks.json`                | Built-in / custom subagent              |
| **Claude Code**        | `CLAUDE.md` (`@AGENTS.md`)                      | `.claude/rules/*.md`                     | `.claude/skills/*`      | `.claude/settings.json`             | `.claude/agents/code-reviewer.md`       |
| **OpenAI Codex**       | `AGENTS.md`                                     | Nested `AGENTS.md`                       | `.agents/skills/*`      | `.codex/hooks.json` + `config.toml` | Delegated review thread                 |
| **Cursor**             | `AGENTS.md`                                     | `.cursor/rules/*.mdc`                    | `.agents/skills/*`      | `.cursor/hooks.json`                | `.cursor/agents/code-reviewer.md`       |
| **GitHub Copilot**     | `AGENTS.md` + `.github/copilot-instructions.md` | `.github/instructions/*.instructions.md` | `.agents/skills/*`      | Org / repo policies + CI            | `.github/agents/code-reviewer.agent.md` |

Run `npm run verify:ai` (also enforced in CI) to validate frontmatter schemas, `@` imports, hook manifests, and skill parity across adapters.
