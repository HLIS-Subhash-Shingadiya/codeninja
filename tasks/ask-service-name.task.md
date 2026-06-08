---
type: task
name: ask-service-name
---

Read `context.services` to get list of already initialized services.

If services exist, show them to the user:
"Existing services: [list]"

Ask the user exactly this question:

"Enter a name for this service."

Example: auth, ledger, payments, notifications

Wait for user input.

Validate:
- Lowercase only
- No spaces (hyphens or underscores allowed)
- Must NOT already exist in `context.services`
- If duplicate → inform user and ask again

Store result in: `context.current_init.service_name`

Do not ask any other question in this task.
