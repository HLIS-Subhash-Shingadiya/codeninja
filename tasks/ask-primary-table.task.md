---
type: task
name: ask-primary-table
---

Read `context.db.schema.tables` to get list of available tables.

If no tables exist in context:
  Inform user: "No tables found in context. Run @sync or @initialize-project first to register your schema."
  Ask: "Enter the table name manually."
  Store result and continue.

If tables exist:
  Ask the user exactly this question:

  "Which database table will this endpoint primarily interact with?"

  List all tables from context.db.schema.tables with their column count.
  Example:
    1. users (7 columns)
    2. products (12 columns)
    3. orders (9 columns)

  Add option: "None (this endpoint does not use a DB table)"

  Wait for user selection.

Store result in: `context.current_api.primary_table`

Do not ask any other question in this task.
