---
type: task
name: ask-service-port
---

Read `context.services` and collect all ports already in use.

If ports are in use, show them:
"Ports already in use: [list]"

Ask the user exactly this question:

"Enter the port number for this service."

Wait for user input.

Validate:
- Must be a valid port number (1024–65535)
- Must NOT conflict with any port already in `context.services`
- If conflict → inform user and ask again

Store result in: `context.current_init.port`

Do not ask any other question in this task.
