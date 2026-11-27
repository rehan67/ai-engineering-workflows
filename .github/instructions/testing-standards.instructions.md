---
description: Deterministic node:test conventions for HTTP and domain suites
applyTo: "tests/**/*.ts"
---

# Testing Instructions

- Use `node:test` and `node:assert/strict` with ephemeral port `0` on `127.0.0.1`.
- Always tear down servers in `finally` using `server.closeAllConnections()` and `server.close()`.
