---
trigger: glob
description: Domain layer purity and business invariant constraints for Course entities.
globs: "**/src/domain/**/*.ts, **/src/course.ts"
---

# Domain Purity Rules

- Keep domain modules 100% pure TypeScript. Never import `node:http`, `node:net`, `node:fs`, or environment variables (`process.env`) inside `src/domain/`.
- Enforce invariants inside constructors and domain methods (`Course`):
  - Trimmed non-empty `title` bounded to `1..120` characters.
  - Integer `capacity` bounded to `1..1000`.
  - Strict RFC UUID (`v1`–`v5`) validation on `studentId`, normalized to lowercase so duplicate enrolments remain idempotent no-ops.
- Throw `RangeError` for caller input violations and `Error` for state conflicts (such as full capacity) so transport adapters can map status codes without coupling domain classes to HTTP.
