---
type: task
name: collect-seed-data
---

# Task: collect-seed-data

Orchestrates seed row collection for `context.current_db.table_name`.

Step 1 — Run task: `ask-seed-rows-count`
- Stores: `context.current_db.seed_count`

Step 2 — Repeat `context.current_db.seed_count` times:
Run task: `ask-seed-row-values`
- Appends each completed row to: `context.current_db.seed_rows[]`

After all rows are collected, show preview:
"Seed data collected: [N] rows for [table_name]"
Return to calling workflow.
