---
type: task
name: ask-index-type
---

Ask the user exactly this question:

"Is this a standard index or a partial index?"

Present options:
1. Standard index — covers all rows in the table
2. Partial index — only indexes rows matching a WHERE condition

Show guidance:
"Partial indexes are useful when queries always filter by a specific condition.
Example: WHERE is_deleted = FALSE — if you never query deleted records,
a partial index on active records only is smaller and faster."

Wait for user selection.

Store result in: `context.current_db.index_type`
- Option 1 → "standard"
- Option 2 → "partial"

If "partial":
  Ask the user exactly this question:

  "Enter the WHERE condition for this partial index."

  Examples:
    WHERE is_deleted = FALSE
    WHERE status = 0
    WHERE botstatus = 'Running'

  Wait for input.

  Validate: must start with WHERE or be a valid SQL condition.
  (Agent can prepend WHERE if user forgets it.)

  Store result in: `context.current_db.index_where_clause`

Do not ask any other question in this task.
