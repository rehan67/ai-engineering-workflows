# Execution Plans (`docs/plans/`)

Versioned specifications generated during the **Plan** stage of the **Plan → Implement → Review** workflow (`docs/workflow.md`).

## Naming & Lifecycle

1. Create `docs/plans/YYYY-MM-DD-<feature-slug>.md` using `.agents/skills/plan-course-change/assets/plan-template.md`.
2. Confirm missing product decisions with the repository owner before editing `src/`.
3. During **Implement** and **Review**, verify code diffs and `node:test` coverage directly against the persisted plan file rather than relying on transient chat history.
