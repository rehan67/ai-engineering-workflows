---
description: HTTP transport bounds, UTF-8 chunking, headers, and loopback binding
applyTo: "src/http/**/*.ts,src/server.ts"
---

# HTTP Security Instructions

- Bind strictly to `127.0.0.1`; cap request bodies at `4096` bytes (`413`); decode UTF-8 after `Buffer.concat`.
- Always send `content-type: application/json`, `cache-control: no-store`, and `x-content-type-options: nosniff`, with safe generic error messages.
