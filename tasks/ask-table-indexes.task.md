---
type: task
name: ask-table-indexes
---

Read `context.current_db.columns` to analyze the columns defined so far.
Read `context.current_db.needs_status` and `context.current_db.needs_soft_delete`.

Agent auto-generates suggested indexes based on rules from database-agent.md:

1. For every column ending in `_id` → suggest: `idx_<table>_<col_name>`
2. If both `status` and `is_deleted` exist → suggest compound: `idx_<table>_status_is_deleted`
3. If `created_at` exists on an event/log table → suggest: `idx_<table>_created_at` with DESC
4. If `email` exists → suggest: `idx_<table>_email`
5. If `symbol` exists → suggest: `idx_<table>_symbol`

Display to user:

"Suggested indexes based on your columns:
  ✓ idx_<table>_<col1>   ON (<col1>)
  ✓ idx_<table>_<col2>   ON (<col2>)
  ✓ idx_<table>_status_is_deleted  ON (status, is_deleted)"

Ask the user exactly this question:

"Accept all suggested indexes?"

Present options:
1. Yes — use all suggested indexes
2. Remove some — I want to deselect specific ones
3. Add more — I want to add additional indexes
4. Start from scratch — define indexes manually

Wait for user selection.

If "Remove some":
  List indexes with checkboxes
  Ask which to remove — one at a time

If "Add more":
  Ask: "Describe the additional index (which column or columns?)"
  Repeat until user is done

Store final list in: `context.current_db.indexes[]`
Each entry: `{ name: "idx_...", columns: [...], desc: true/false, where: null }`

Do not ask any other question in this task beyond index selection.
