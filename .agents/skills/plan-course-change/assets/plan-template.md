# Feature Plan: <Short Feature Title>

## Goal & Scope

- **Objective:** <One-sentence summary of observable behaviour>
- **Out of Scope:** <Explicit exclusions so scope does not creep>

## HTTP & Domain Specification

- **Endpoint / Method:** `<METHOD> <PATH>`
- **Success Response:** `<Status>` — `<JSON shape & headers>`
- **Error Responses:**
  - `400` / `404` / `409` / `413` / `415` — `<Safe generic error behaviour>`
- **Preserved Invariants:**
  - `Course` capacity (`1..1000`), title (`1..120`), and case-insensitive UUID replay idempotency.
  - Streaming `4096`-byte cap, multi-chunk UTF-8 safety, `no-store` + `nosniff`, and `127.0.0.1` binding.

## File Boundaries

- `src/domain/...` — <Domain changes, if any>
- `src/http/...` — <Transport changes>
- `tests/...` — <Behaviour tests to add>

## Acceptance Tests & Verification

- [ ] Failing behaviour test added first in `tests/application.test.ts`
- [ ] `npm test` passes
- [ ] `npm run verify:ai` and `npm run format:check` pass
- [ ] `npm audit --omit=dev --audit-level=high` reports 0 high/critical vulnerabilities
