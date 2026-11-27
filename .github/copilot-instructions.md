# GitHub Copilot Repository Instructions

Follow [AGENTS.md](../AGENTS.md) as the canonical engineering reference and [docs/workflow.md](../docs/workflow.md) for the **Plan → Implement → Review** workflow.

## Key Constraints

- Zero runtime npm dependencies; Node.js 22+ TypeScript (`NodeNext`, `strict: true`).
- Domain logic in `src/domain/` stays free of HTTP/transport imports; HTTP boundary checks live in `src/http/`.
- Preserve `127.0.0.1` loopback binding, `4096`-byte request body cap, case-insensitive student UUID replay idempotency, and non-leaky JSON error responses.
- Verify changes with `npm test`, `npm run verify:ai`, `npm run format:check`, and `npm audit --omit=dev --audit-level=high`.
