---
type: task
name: ask-new-service-name
---

# Task: ask-new-service-name

Ask: "Enter the new name for '[context.current_refactor.old_service_name]':"
- Validate: must not already exist in `context.services` — error if conflict
- Validate: lowercase, no spaces (suggest replacing spaces with hyphens)
- Stores: `context.current_refactor.new_service_name`

Do not ask any other question in this task.
