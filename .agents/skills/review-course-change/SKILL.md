---
name: review-course-change
description: Reviews changes to this course API for correctness, security bounds, and regressions. Use for a requested pre-merge review after implementation.
license: MIT
compatibility: Node.js >=22, TypeScript strict ESM
---

# Review Course Change

Perform an objective pre-merge audit against repository invariants and the agreed specification.

## Steps

1. **Inspect Complete Diff:**
   - Run `git status` and `git diff` to review every modified and untracked file.
   - Verify no out-of-scope edits, secret files, or unjustified dependencies were introduced.
2. **Audit Against Security & Domain Checklist:**
   - Evaluate every criterion in [references/review-checklist.md](./references/review-checklist.md).
3. **Run Verification Suite:**
   - Execute `npm run format:check`, `npm run verify:ai`, `npm test`, and `npm audit --omit=dev --audit-level=high`.
4. **Emit Structured Review Report:**
   - List actionable defects with `file:line` references, concrete failure scenarios, and severity.
   - Separate verified command outputs from unverified assumptions or out-of-scope limitations. Do not silently rewrite product scope during review.
