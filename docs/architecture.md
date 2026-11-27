# Architecture

A zero-runtime-dependency TypeScript service demonstrating clean domain/transport separation alongside modern cross-agent AI governance.

## Application Layers

| Layer                    | Path                             | Responsibility                                                                                                                                  | Constraints                                                              |
| :----------------------- | :------------------------------- | :---------------------------------------------------------------------------------------------------------------------------------------------- | :----------------------------------------------------------------------- |
| **Domain**               | `src/domain/course.ts`           | `Course` entity, title & capacity invariants, UUID (`v1`–`v5`) validation, case-insensitive enrolment replay idempotency                        | Pure TypeScript; zero `node:http`, `node:fs`, or `process.env` imports   |
| **HTTP Transport**       | `src/http/app.ts`                | `application()` factory, `4096`-byte streaming cap, multi-chunk UTF-8 buffering, JSON object validation, security headers, error status mapping | Never leaks stack traces or raw internals; sets `no-store` and `nosniff` |
| **Entrypoint & Exports** | `src/course.ts`, `src/server.ts` | Stable module exports and CLI listener on `http://127.0.0.1:5082`                                                                               | Binds strictly to loopback (`127.0.0.1`)                                 |

## HTTP Contract

| Method & Route                  | Request Body                            | Success                                                           | Error Statuses                                                                  |
| :------------------------------ | :-------------------------------------- | :---------------------------------------------------------------- | :------------------------------------------------------------------------------ |
| `GET /health`                   | None                                    | `200` `{"status":"ok"}`                                           | —                                                                               |
| `POST /courses`                 | `{"title": string, "capacity": number}` | `201` `{"id", "title", "capacity"}`                               | `400` invalid JSON/input, `413` `> 4096` bytes, `415` non-JSON                  |
| `POST /courses/:id/enrollments` | `{"studentId": string}`                 | `200` `{"id", "enrolled"}` (idempotent on duplicate student UUID) | `400` invalid UUID/JSON, `404` unknown course, `409` course full, `413` / `415` |
| `GET /courses/:id`              | _Intentionally unimplemented_           | _Target of the hands-on exercise in `docs/workflow.md`_           | —                                                                               |

Data is stored in memory per `application()` instance; restarting the process resets state. No external database, cloud account, or AI API key is required to build or run the service.

## AI Context & Guardrail Architecture

- **Single Root Source of Truth (`AGENTS.md`):** Shared repository map, commands, and invariants (`CLAUDE.md` imports `@AGENTS.md` natively without text duplication).
- **Path-Scoped Rules:** `.agents/rules/`, `.claude/rules/`, `.cursor/rules/`, and `.github/instructions/` inject domain purity, HTTP security, or testing rules only when matching files are active.
- **Deterministic Hooks (`scripts/hooks/`):** Cross-platform Node.js `PreToolUse` / `PostToolUse` scripts wired into `.agents/hooks.json`, `.claude/settings.json`, `.codex/hooks.json`, and `.cursor/hooks.json` hard-block `.env` credential reads, `0.0.0.0` binding, force-pushes, and unauthorized `npm publish`.
- **Isolated Reviewer Subagents:** Read-only reviewer profiles in `.claude/agents/`, `.cursor/agents/`, and `.github/agents/` audit diffs in a separate context window that cannot mutate files.
