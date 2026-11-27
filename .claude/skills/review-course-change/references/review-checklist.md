# Pre-Merge Review Checklist

## 1. Domain Integrity (`src/domain/`)

- [ ] Zero `node:http`, `node:net`, `node:fs`, or `process.env` imports in domain modules.
- [ ] `Course` rejects empty/whitespace titles, titles `> 120` chars, non-integer capacities, and capacities outside `1..1000`.
- [ ] `enroll()` validates RFC UUID (`v1`–`v5`) format and normalizes case (`toLowerCase()`) so repeated enrolment of the same student remains idempotent (`200`, single seat).
- [ ] Distinct student enrolment beyond capacity throws conflict (`409` at HTTP layer).

## 2. HTTP & Transport Security (`src/http/` & `src/server.ts`)

- [ ] Server binds exclusively to `127.0.0.1` when started locally.
- [ ] Write requests enforce `Content-Type: application/json` (`415` otherwise) and `4096`-byte streaming ceiling (`413` otherwise).
- [ ] Request streams accumulate `Buffer` chunks before `Buffer.concat(chunks).toString("utf8")` decoding.
- [ ] Route parameters validate identifier syntax safely and never reflect raw untrusted input or internal stack traces in error responses.
- [ ] Every response sets `content-type: application/json`, `cache-control: no-store`, and `x-content-type-options: nosniff`.

## 3. Tests & AI Workflow Hygiene

- [ ] HTTP tests bind port `0` on `127.0.0.1` and close all connections inside `finally`.
- [ ] `npm run format:check`, `npm run verify:ai`, `npm test`, and `npm audit --omit=dev --audit-level=high` all succeed with captured output.
