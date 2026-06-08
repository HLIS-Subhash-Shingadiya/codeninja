---
type: task
name: ask-new-column-name
---

Read `context.current_refactor.old_column_name` to show the current name.

Ask the user exactly this question:

"Enter the new name for column '[old_column_name]'."

Wait for user input.

Validate:
- snake_case only
- No spaces
- Must not already exist in the same table's columns in context

Store result in: `context.current_refactor.new_column_name`

Do not ask any other question in this task.
