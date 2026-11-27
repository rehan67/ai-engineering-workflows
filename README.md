# AI Engineering Workflows — Starter Kit

A minimal, runnable TypeScript course API paired with ready-to-use **Plan → Implement → Review** configurations for **Google Antigravity**, **Claude Code**, **OpenAI Codex**, **Cursor**, and **GitHub Copilot**.

Zero runtime npm dependencies. Free under the MIT licence.

---

## 1. Quickstart (Run Locally in 1 Minute)

Requires **Node.js 22+**.

```bash
npm ci
npm test
npm start
```

The server listens on `http://127.0.0.1:5082`. Try it in a second terminal:

```bash
# 1. Health check
curl http://127.0.0.1:5082/health

# 2. Create a course with capacity 1 (copy the returned "id")
curl -X POST http://127.0.0.1:5082/courses \
  -H "Content-Type: application/json" \
  -d '{"title":"Software Architecture","capacity":1}'

# 3. Enrol a student (replace <COURSE_ID>; run twice to confirm idempotent 200)
curl -X POST http://127.0.0.1:5082/courses/<COURSE_ID>/enrollments \
  -H "Content-Type: application/json" \
  -d '{"studentId":"11111111-1111-4111-8111-111111111111"}'
```

Enrolling a **second distinct student** when full returns `409`. Restart the server to reset in-memory data.

---

## 2. Which Files to Use for Each AI Tool

All tools share **`AGENTS.md`** as the single source of truth, plus a dedicated folder for tool-specific rules, skills, hooks, and reviewer agents:

### Google Antigravity

- **Files used:** `AGENTS.md` + `.agents/`
  - `.agents/rules/` — Path-scoped rules (`domain-purity.md`, `http-security.md`, `testing-standards.md`)
  - `.agents/skills/` — Reusable workflow skills (`SKILL.md`)
  - `.agents/hooks.json` — `PreToolUse` / `PostToolUse` safety hooks
- **How to run:** Open this repository in Antigravity and type `/plan-course-change`, `/implement-course-change`, or `/review-course-change` in chat.

### Claude Code

- **Files used:** `CLAUDE.md` (auto-imports `@AGENTS.md` and `@docs/workflow.md`) + `.claude/`
  - `.claude/settings.json` — Safe command allowlists, `.env` blocks, and lifecycle hooks
  - `.claude/rules/` — Path-scoped rules for `src/domain/`, `src/http/`, and `tests/`
  - `.claude/skills/` — Project slash commands (`/plan-course-change`, `/implement-course-change`, `/review-course-change`)
  - `.claude/agents/code-reviewer.md` — Isolated read-only reviewer subagent
- **How to run:** Start `claude` in the repository root, run `/plan-course-change`, then `/implement-course-change`, and ask the `code-reviewer` subagent (or `/review-course-change`) to audit your diff.

### OpenAI Codex

- **Files used:** `AGENTS.md` + `.agents/skills/` + `.codex/`
  - `.codex/config.toml` — Workspace sandbox and approval defaults
  - `.codex/hooks.json` — `PreToolUse` / `PostToolUse` safety hooks
- **How to run:** Start `codex` in the repository root and ask it to plan, implement, and review the `GET /courses/:id` task in `docs/workflow.md` (Codex discovers `AGENTS.md` and `.agents/skills/` automatically).

### Other Tools (Cursor & GitHub Copilot)

- **Cursor:** Uses `AGENTS.md`, `.cursor/rules/*.mdc` (file-scoped rules), `.cursor/hooks.json` (read/shell guards), `.agents/skills/`, and `.cursor/agents/code-reviewer.md`.
- **GitHub Copilot:** Uses `AGENTS.md`, `.github/copilot-instructions.md`, `.github/instructions/*.instructions.md`, and `.github/agents/code-reviewer.agent.md`.

> **Tip for your own projects:** Keep `AGENTS.md` + `scripts/hooks/` and only the dot-folder(s) for the AI tools your team actually uses (adjust `scripts/verify-ai-config.mjs` if you remove unused tool folders).

---

## 3. Hands-On Exercise (`Plan → Implement → Review`)

`GET /courses/:id` is **intentionally left out** so you can test the workflow end-to-end (full spec in [docs/workflow.md](docs/workflow.md)):

1. **Plan (`/plan-course-change`):** Inspect `src/domain/` and `src/http/` and save a short acceptance plan in `docs/plans/`.
2. **Implement (`/implement-course-change`):** Add a failing test in `tests/application.test.ts` first, implement `GET /courses/:id`, and run `npm test`.
3. **Review (`/review-course-change`):** Review the complete `git diff` in a read-only reviewer session against capacity, UUID, header, and error-handling invariants.

---

## 4. Commands

| Command                                   | Purpose                                                       |
| :---------------------------------------- | :------------------------------------------------------------ |
| `npm ci`                                  | Clean-install exact development dependencies                  |
| `npm test`                                | Build TypeScript and run HTTP, domain, and AI guardrail tests |
| `npm run verify:ai`                       | Validate `SKILL.md` frontmatter, `@` imports, rules, & hooks  |
| `npm run format`                          | Format files with Prettier (`npm run format:check` to verify) |
| `npm start`                               | Start local server on `http://127.0.0.1:5082`                 |
| `npm audit --omit=dev --audit-level=high` | Check production dependency vulnerabilities                   |

---

## 5. Codebase Map & Limits

- `src/domain/` — Pure `Course` entity (capacity `1..1000`, UUID validation, replay idempotency)
- `src/http/` — Node HTTP adapter (`4096`-byte body limit, chunked UTF-8 safety, `no-store` + `nosniff` headers)
- `scripts/` — Cross-platform Node.js hook guards (`scripts/hooks/`) and AI config validator
- `docs/` — [architecture.md](docs/architecture.md), [workflow.md](docs/workflow.md), [dependencies.md](docs/dependencies.md), and `docs/plans/`

**Limits:** Local educational API without authentication or durable storage—do not expose publicly without a security review. Rules guide model behaviour and `PreToolUse` hooks block `.env` reads and unsafe commands in supported agents, but neither replaces OS/container sandboxing.

## Official References

- [AGENTS.md Standard](https://agents.md/) · [Agent Skills (`SKILL.md`)](https://agentskills.io/specification)
- [Google Antigravity Docs](https://antigravity.google/docs/rules) · [Claude Code Docs](https://code.claude.com/docs/en/memory) · [OpenAI Codex Docs](https://developers.openai.com/codex/guides/agents-md)
- [Cursor Rules & Hooks](https://cursor.com/docs/context/rules) · [GitHub Copilot Customizations](https://docs.github.com/en/copilot/customizing-copilot)
