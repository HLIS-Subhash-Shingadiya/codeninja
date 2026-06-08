---
type: task
name: ask-old-service-name
---

# Task: ask-old-service-name

Ask: "Enter the current service name to rename:"
- Show available service names from `context.services` as options
- Validate: name must exist in `context.services` — error if not found
- Stores: `context.current_refactor.old_service_name`

Do not ask any other question in this task.
