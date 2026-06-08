---
type: task
name: ask-react-target-service
---

Read `context.services` and filter for services where `type == "reactjs"`.

If no ReactJS services exist:
  Inform user:
  "No ReactJS services have been initialized yet. Run @initialize-project
  and select ReactJS first, then run this command again."
  Abort task.

If exactly one ReactJS service exists:
  Inform user: "Using ReactJS service: [service_name] (port [port])"
  Store automatically: `context.current_action.service_name = <only_service>`
  Return without asking.

If multiple ReactJS services exist:
  Ask the user exactly this question:

  "Which ReactJS service would you like to work on?"

  List only ReactJS services:
    1. [service_name] — port [port] — [description]
    2. [service_name] — port [port] — [description]

  Wait for user selection.

Store result in: `context.current_action.service_name`

Do not ask any other question in this task.