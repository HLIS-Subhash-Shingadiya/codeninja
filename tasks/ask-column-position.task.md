---
type: task
name: ask-column-position
---

Read `context.current_db.table_name` and `context.db.schema.tables[<table>].columns`
to list the current columns in order.

Display current column order:
"Current columns in '[table_name]':
  1. id
  2. user_id
  3. email
  4. created_at
  ..."

Read `context.db.type`.

If db_type == "mysql":
  Show: "MySQL supports AFTER <col> — the column will be physically placed
  after '[selected_column]' in the table."

If db_type == "postgresql":
  Show: "Note: In PostgreSQL, ADD COLUMN always appends to the end physically.
  The position here is for documentation only."

If db_type == "mongodb":
  Skip this task entirely — MongoDB documents have no fixed column order.
  Store: `context.current_db.new_column_after = null`
  Return.

Present: numbered list of current columns
Add option: "End of table (default)"

Wait for user selection.

Store result in: `context.current_db.new_column_after`

Do not ask any other question in this task.
