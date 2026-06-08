---
type: task
name: ask-linked-service
---

Read `context.services` and filter for services where `type == "nodejs"`.

## If no NodeJS services exist

Inform the user:

"A ReactJS frontend cannot be initialized without a linked NodeJS backend
service. No NodeJS services are registered in this project yet.

Please run @initialize-project and select NodeJS first, then come back to
initialize your ReactJS frontend."

Abort the workflow. Do not proceed.

## If exactly one NodeJS service exists

Inform the user:
"Your ReactJS app will be linked to: [service_name] (port [port])"

Store automatically:
- `context.current_init.linked_service = <service_name>`
- `context.current_init.linked_service_port = <port>`
- `context.current_init.encryption_key = context.services[service_name].encryption_key`
- `context.current_init.encryption_iv = context.services[service_name].encryption_iv`
- `context.current_init.api_key = context.services[service_name].api_key`

Return without asking. Proceed to next step.

## If multiple NodeJS services exist

Ask the user exactly this question:

"Which backend NodeJS service will this ReactJS app connect to?"

List only NodeJS services (skip reactjs and database-only entries):
  1. [service_name] — port [port] — [description]
  2. [service_name] — port [port] — [description]

Wait for user selection.

After selection, store:
- `context.current_init.linked_service = <selected_service_name>`
- `context.current_init.linked_service_port = <selected_port>`
- `context.current_init.encryption_key = context.services[selected].encryption_key`
- `context.current_init.encryption_iv = context.services[selected].encryption_iv`
- `context.current_init.api_key = context.services[selected].api_key`

Confirm to user:
"Linked to: [service_name]. Encryption keys and API key will be inherited
automatically — you will not be asked for them."

Do not ask any other question in this task.