---
type: task
name: ask-old-module-name
---

# Task: ask-old-module-name

Read the target service name from: `context.current_refactor.old_service_name` (set by ask-old-service-name).

Ask: "Enter the current module name to rename:"
- Show available modules from `context.services[<service>].modules`
- Validate: must exist in the service — error if not found
- Stores: `context.current_refactor.old_module_name`

Do not ask any other question in this task.
