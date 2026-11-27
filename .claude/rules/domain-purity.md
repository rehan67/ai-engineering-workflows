---
paths:
  - "src/domain/**/*.ts"
  - "src/course.ts"
---

# Domain Purity Rules

- Keep domain modules 100% pure TypeScript. Never import `node:http`, `node:net`, `node:fs`, or `process.env` inside `src/domain/`.
- Enforce all `Course` invariants inside the domain model:
  - Trimmed non-empty `title` (`1..120` chars) and integer `capacity` (`1..1000`).
  - Strict UUID (`v1`–`v5`) validation on `studentId`, normalized to lowercase for replay idempotency.
- Throw `RangeError` for invalid inputs and `Error` for capacity conflicts so the HTTP adapter maps status codes cleanly.
