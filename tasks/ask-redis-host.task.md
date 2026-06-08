---
type: task
name: ask-redis-host
---

Ask the user exactly this question:

"Enter the Redis host for this service."

Show default: localhost

If user presses enter without input → use "localhost".

Store result in: `context.current_init.redis_host`

Do not ask any other question in this task.
