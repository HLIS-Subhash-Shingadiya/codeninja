---
type: task
name: ask-table-name
---

Read `context.db.schema.tables` to get list of available tables.

If tables exist in context:
  Ask the user exactly this question:

  "Which table are you working with?"

  List all tables from context.db.schema.tables.

  Wait for user selection.

If no tables exist:
  Ask the user exactly this question:

  "Enter the table name."

  Wait for user input.
  Validate: snake_case, plural form recommended (e.g. users, products, orders)

If called from a @refactor workflow → store in: `context.current_refactor.table_name`
If called from any @db:* workflow → store in: `context.current_db.table_name`

Agent determines caller from `context.last_command`:
- "refactor" → use current_refactor
- any other value → use current_db

Do not ask any other question in this task.
