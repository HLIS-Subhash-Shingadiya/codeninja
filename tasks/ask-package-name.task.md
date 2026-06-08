---
type: task
name: ask-package-name
---

Read `context.current_init.service_name` and use it as the suggested default.

Ask the user exactly this question:

"Enter the npm package name for this service."

Show suggested default: [service_name]

If user presses enter without input → use the service_name as-is.

Validate:
- Lowercase
- No spaces
- Valid npm package name format

Store result in: `context.current_init.package_name`

Do not ask any other question in this task.
