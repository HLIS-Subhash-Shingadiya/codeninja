---
type: task
name: ask-api-version
---

Read service name from context — check in this order:
  1. `context.current_api.service_name`
  2. `context.current_action.service_name`
Use whichever is populated.
Read `context.services[<resolved_service_name>].versions` if available.

If only v1 exists (most common case):
  Inform user: "Using API version: v1"
  Store automatically: `context.current_api.version = "v1"`
  Return without asking.

If multiple versions exist OR user is adding a new version:
  Ask the user exactly this question:

  "Which API version will this endpoint belong to?"

  List existing versions and add option for new version.

  Wait for user selection.

Store result in: `context.current_api.version`

Do not ask any other question in this task.
