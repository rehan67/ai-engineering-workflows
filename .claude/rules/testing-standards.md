---
paths:
  - "tests/**/*.ts"
---

# Testing Standards

- Use `node:test` and `node:assert/strict` with zero external test libraries.
- Listen on ephemeral port `0` bound to `"127.0.0.1"` and tear down inside `finally` via `server.closeAllConnections()` + `server.close(...)`.
- Cover happy paths, idempotent replays, capacity/size bounds, and safe error status codes.
