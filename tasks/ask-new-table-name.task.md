---
type: task
name: ask-new-table-name
---

Read `context.current_refactor.table_name` to show the current name.

Ask the user exactly this question:

"Enter the new name for table '[current_table_name]'."

Wait for user input.

Validate:
- Must be lowercase snake_case
- Must start with tbl_
- Must not already exist in `context.db.schema.tables`
- No spaces

Store result in: `context.current_refactor.new_table_name`

Do not ask any other question in this task.