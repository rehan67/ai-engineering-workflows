---
trigger: glob
description: HTTP boundary security, payload bounds, UTF-8 streaming, and loopback binding rules.
globs: "**/src/http/**/*.ts, **/src/server.ts"
---

# HTTP Transport & Security Rules

- Bind local servers strictly to `127.0.0.1` (loopback only); never bind to `0.0.0.0` or `::`.
- Enforce the `4096`-byte request body ceiling while streaming chunks and return `413` immediately on overflow.
- Accumulate raw `Buffer` chunks and decode UTF-8 once via `Buffer.concat(chunks).toString("utf8")` so multi-byte characters split across TCP chunks never corrupt.
- Require `application/json` content type (`415` otherwise) and validate that parsed JSON is a non-null plain object (`400` otherwise).
- Include `"content-type": "application/json"`, `"cache-control": "no-store"`, and `"x-content-type-options": "nosniff"` on every response.
- Never leak stack traces, internal file paths, or raw exception messages in error payloads.
