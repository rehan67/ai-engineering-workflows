---
name: implement-course-change
description: Implements an agreed change to this course API using test-first development while preserving capacity, idempotency, domain purity, and HTTP input bounds.
license: MIT
compatibility: Node.js >=22, TypeScript strict ESM
---

# Implement Course Change

Execute an approved feature plan minimally, cleanly, and with observed test evidence.

## Steps

1. **Load Approved Scope:**
   - Read the agreed specification in `docs/plans/` (or `docs/workflow.md`) plus affected files in `src/domain/`, `src/http/`, and `tests/`.
2. **Red Phase (Write Failing Test First):**
   - Add behaviour tests in `tests/application.test.ts` covering happy paths, unknown/invalid IDs, and boundary cases using ephemeral port `0` on `127.0.0.1`.
   - Run `npm test` to confirm the new test fails for the expected reason.
3. **Green Phase (Minimal Implementation):**
   - Keep pure business logic in `src/domain/` (zero HTTP imports) and transport/routing concerns in `src/http/app.ts`.
   - Preserve `4096`-byte body bounds, `Buffer.concat` UTF-8 decoding, `no-store` + `nosniff` headers, safe error messages, and duplicate-student replay idempotency.
4. **Verify & Format:**
   - Run `npm run format`, `npm test`, `npm run verify:ai`, and `npm audit --omit=dev --audit-level=high`.
   - Report real command outputs and note any remaining architectural limitations. Never run `npm publish` or paid/infrastructure actions without explicit owner direction.
