---
type: task
name: ask-new-module-name
---

# Task: ask-new-module-name

Ask: "Enter the new name for '[context.current_refactor.old_module_name]':"
- Validate: must not already exist in the service — error if conflict
- Use PascalCase (e.g., "UserOrders" not "userorders")
- Stores: `context.current_refactor.new_module_name`

Do not ask any other question in this task.
