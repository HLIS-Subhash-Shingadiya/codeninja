---
type: task
name: ask-module-name
---

Read service name from context — check in this order:
  1. `context.current_api.service_name`
  2. `context.current_action.service_name`
Use whichever is populated.
Read `context.services[<resolved_service_name>].modules` if available.

If modules exist, show them:
"Existing modules in this service: [list]"

Ask the user exactly this question:

"Enter the module name."

Example: Products, Orders, Invoice, Users

Wait for user input.

Validate:
- PascalCase recommended (e.g. Products not products)
- Must NOT already exist in the service's modules list
- If duplicate → inform user and ask again

Store result in: `context.current_action.module_name`

Do not ask any other question in this task.
