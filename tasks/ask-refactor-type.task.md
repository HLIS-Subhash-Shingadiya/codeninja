---
type: task
name: ask-refactor-type
---

Ask the user exactly this question:

"What would you like to refactor?"

Present options:
1. Rename a database column
2. Rename a database table
3. Rename a service
4. Rename a module
5. Restructure files within a service

Wait for user selection.

Store result in: `context.current_refactor.type`
- Option 1 → "rename_column"
- Option 2 → "rename_table"
- Option 3 → "rename_service"
- Option 4 → "rename_module"
- Option 5 → "restructure"

Do not ask any other question in this task.
