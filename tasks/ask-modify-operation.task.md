---
type: task
name: ask-modify-operation
---

Read `context.current_db.table_name` to show context.

Ask the user exactly this question:

"What modification do you want to make to '[table_name]'?"

Present options:
1. Add a new column
2. Rename a column
3. Drop a column
4. Change a column's data type
5. Add a CHECK constraint to an existing column
6. Add a new index → (routes to @db:add-index)

Wait for user selection.

Store result in: `context.current_db.modify_operation`
- Option 1 → "add_column"
- Option 2 → "rename_column"
- Option 3 → "drop_column"
- Option 4 → "change_type"
- Option 5 → "add_constraint"
- Option 6 → "add_index"

If option 6 selected:
  Store: `context.current_db.modify_operation = "add_index"`
  Inform user: "This will run the @db:add-index workflow."
  Return to workflow — do not trigger the sub-workflow directly.
  The calling workflow (db-modify-table) will handle the route.

Do not ask any other question in this task.
