---
type: task
name: generate-ioRedis
agent: nodejs-agent
---

# File: utilities/ioRedis.js

## Purpose
Creates, configures, and exports a single ioredis connection instance.
All files that need Redis (headerValidator for token version checking,
model files for caching) import this single shared connection. The
connection is established once at module load time.

This task also defines the Redis installation and startup commands that
the agent outputs to the developer as part of the `@initialize-project`
final summary, so the developer can get Redis running locally before
starting the service.

---

## Language Branch

Read `context.current_init.language` (or `context.services[name].language`).

**TypeScript — generate `utilities/ioRedis.ts`:**
```typescript
import Redis from 'ioredis';

const redisClient = new Redis({
    host: process.env.REDIS_HOST || 'localhost',
    port: parseInt(process.env.REDIS_PORT || '6379', 10),
});

export default redisClient;
```

**JavaScript — generate `utilities/ioRedis.js` (existing behavior — see below)**

---

## Dependencies to Import

- `ioredis` — imported as `IORedis` (capital letters). The Redis client
  library.
- `../logger/logging` — imported as `log`. Used for connection success
  and failure logging.

---

## Module-Level Variables

### connection
Declared with `let` before the try/catch block so it is in scope for
the export line. Initialized inside the try block.

---

## Connection Setup

Wrap the entire connection creation in a try/catch block.

Inside try:
Create `new IORedis` instance with these configuration values:
- `host` — read from `process.env.REDIS_HOST`. This value is already
  in `.env` from the initialize-project workflow.
- `port` — read from `process.env.REDIS_PORT` parsed as an integer.
- `maxRetriesPerRequest: null` — required when using ioredis with
  BullMQ or any queue library. Also prevents ioredis from throwing
  on commands during reconnection. Set this always regardless of
  whether queues are used — it is a safe default.

After successful instantiation — log at info level with message
"Successfully connected to Redis" and include host and port values.

Inside catch:
Log at error level with message "Failed to connect to Redis" and the
error object. Re-throw the error. A Redis connection failure at startup
is unrecoverable — the service should not start without Redis since
token validation depends on it.

---

## Redis Setup Instructions (output by agent in final summary)

When this file is generated, the agent appends the following Redis
setup instructions to the `@initialize-project` final summary output.
These are not written into the file itself — they are printed to the
developer as next steps.

### macOS (Homebrew)
```
brew install redis
brew services start redis
```

### Ubuntu / Debian Linux
```
sudo apt update
sudo apt install redis-server
sudo systemctl start redis
sudo systemctl enable redis
```

### Windows
```
winget install Redis.Redis
redis-server
```

### Verify Redis is running (all platforms)
```
redis-cli ping
```
Expected response: `PONG`

---

## Export
```
module.exports = connection
```

The connection instance is exported directly. Imported as:
`const redis = require('../utilities/ioRedis')`

Then used as: `redis.get(key)`, `redis.set(key, value)`, etc.

---

## What This File Does NOT Do

- Does not define any Redis helper functions — raw ioredis methods are
  used directly by callers
- Does not implement retry logic beyond ioredis built-in reconnection
- Does not expire keys — TTL decisions belong to the caller
- Does not implement pub/sub — that would be a separate connection
  instance if needed
- Does not fall back to in-memory storage if Redis is unavailable —
  startup failure is the correct behavior