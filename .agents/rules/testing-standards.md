---
trigger: glob
description: Testing conventions for deterministic Node test runner suites and ephemeral HTTP servers.
globs: "**/tests/**/*.ts"
---

# Testing Standards

- Use Node's built-in `node:test` and `node:assert/strict` modules—do not add third-party test frameworks.
- Bind HTTP test servers to port `0` on `"127.0.0.1"` so tests run concurrently without port collisions or firewall prompts.
- Always close test servers inside a `finally` block calling `server.closeAllConnections()` followed by `server.close(...)` so `node --test` exits deterministically without hanging handles.
- Test observable HTTP status codes, response headers, boundary limits, and replay idempotency rather than private class internals.
