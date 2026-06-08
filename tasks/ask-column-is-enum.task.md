---
type: task
name: ask-column-is-enum
---

Read the last column in `context.current_db.columns`.
Let col = that column.

Skip this task automatically if:
- Column type is BOOLEAN
- Column type is TIMESTAMPTZ
- Column type is JSON
- Column name ends in `_id`
- Column name ends in `_at`

Otherwise:

Ask the user exactly this question:

"Does column '[col_name]' have a fixed set of allowed values?"

Example: trade_type can only be 'I', 'S', or 'L'
Example: status can only be 0 or 1

Present options:
1. Yes — add a CHECK constraint with allowed values
2. No — any valid value is allowed

Wait for user selection.

If No:
  Store: `context.current_db.columns[last].is_enum = false`
  Return.

If Yes:
  Store: `context.current_db.columns[last].is_enum = true`
  → Immediately run task: `ask-column-enum-values`

Do not ask any other question in this task.
