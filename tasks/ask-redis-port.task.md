---
type: task
name: ask-redis-port
---

Ask the user exactly this question:

"Enter the Redis port for this service."

Show default: 6379

If user presses enter without input → use 6379.

Validate: must be a valid port number (1–65535).

Store result in: `context.current_init.redis_port`

Do not ask any other question in this task.
