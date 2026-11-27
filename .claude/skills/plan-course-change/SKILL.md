---
name: plan-course-change
description: Plans changes to the course API in this repository before writing code. Use when specifying a new course or enrolment feature, endpoint, or invariant update.
license: MIT
compatibility: Node.js >=22, TypeScript strict ESM
---

# Plan Course Change

Produce a concise, verifiable implementation specification before editing application code.

## Steps

1. **Inspect Context & Architecture:**
   - Read `README.md`, `docs/architecture.md`, and `docs/workflow.md`.
   - Inspect `src/domain/course.ts`, `src/http/app.ts`, and `tests/application.test.ts` to map current boundaries and invariants.
2. **Clarify Product Decisions:**
   - Respect scope already authorised by the owner.
   - Ask only for genuinely missing product decisions (such as status codes or response shape ambiguities) rather than inventing extra scope.
3. **Write the Specification:**
   - Draft the plan in `docs/plans/` (or present for approval first) following [assets/plan-template.md](./assets/plan-template.md).
   - State exact HTTP routes, status codes, headers, domain invariants preserved, affected files, and the concrete `node:test` cases to add.
4. **Gate Before Implementation:**
   - Confirm zero unneeded runtime dependencies are introduced and that `127.0.0.1` loopback binding, `4096`-byte body bounds, and enrolment idempotency remain intact.
