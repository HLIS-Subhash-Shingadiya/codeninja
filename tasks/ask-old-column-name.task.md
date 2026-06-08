---
type: task
name: ask-old-column-name
---

Read table name from context — check in this order:
  1. `context.current_refactor.table_name` (if called from @refactor)
  2. `context.current_db.table_name` (if called from @db:modify-table)
Use whichever is populated.
Read `context.db.schema.tables[<table_name>].columns` to list available columns.

Ask the user exactly this question:

"Which column do you want to rename?"

List all columns for the selected table from context.

Wait for user selection.

Store result in: `context.current_refactor.old_column_name`

Do not ask any other question in this task.
