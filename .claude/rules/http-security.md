---
paths:
  - "src/http/**/*.ts"
  - "src/server.ts"
---

# HTTP Transport & Security Rules

- Bind local listeners strictly to `127.0.0.1` (never `0.0.0.0` or `::`).
- Enforce the `4096`-byte streaming request limit (`413` on overflow) and decode UTF-8 only after `Buffer.concat(chunks)`.
- Require `application/json` on write endpoints (`415` otherwise) and verify parsed JSON is a non-array object (`400` otherwise).
- Emit `"content-type": "application/json"`, `"cache-control": "no-store"`, and `"x-content-type-options": "nosniff"` on every response, without exposing internal stack traces.
