---
type: task
name: ask-redis-config
---

## Purpose
Collects Redis connection details in a single grouped display.
Only called in manual init mode. In fast mode, these values are
auto-populated by generate-fast-defaults.

## Display

Show this grouped prompt:
```
REDIS CONNECTION
───────────────────────────────────────────
Redis host   : localhost
Redis port   : 6379
───────────────────────────────────────────
Press ENTER on either field to accept the shown default.
Most local setups use localhost:6379.
```

## Field Rules

### Redis host
- Default: `localhost`
- If user presses enter → use "localhost"
- Store in: `context.current_init.redis_host`

### Redis port
- Default: `6379`
- If user presses enter → use 6379
- Validate: must be a valid port number (1–65535)
- Store in: `context.current_init.redis_port`

## After Collection

Inform user:
"Redis config saved. [redis_host]:[redis_port]"

Do not ask any other question in this task.