---
type: task
name: ask-target-service
---

Read `context.services` and list all initialized services.

If no services exist:
  Inform user: "No services have been initialized yet. Run @initialize-project first."
  Abort task.

If only one service exists:
  Inform user: "Using service: [service_name]"
  Store automatically: `context.current_action.service_name = <only_service>`
  Return without asking.

If multiple services exist:
  Ask the user exactly this question:

  "Which service would you like to target?"

  List all services with their type and port:
  Example:
    1. auth (nodejs, port 1001)
    2. ledger (nodejs, port 1002)
    3. frontend (reactjs, port 3000)

  Wait for user selection.

Store result in: `context.current_action.service_name`

Do not ask any other question in this task.
