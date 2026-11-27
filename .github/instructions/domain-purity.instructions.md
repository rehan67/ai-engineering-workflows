---
description: Domain layer purity and Course entity invariants
applyTo: "src/domain/**/*.ts,src/course.ts"
---

# Domain Purity Instructions

- Keep `src/domain/` pure TypeScript without `node:http`, `node:fs`, or `process.env` dependencies.
- Maintain `Course` invariants: trimmed non-empty `title` (`1..120` chars), integer `capacity` (`1..1000`), and lowercase-normalized UUID (`v1`–`v5`) idempotency.
