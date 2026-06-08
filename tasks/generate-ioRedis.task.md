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
import Redis, { Redis as RedisType } from 'ioredis';
import log from '../logger/logging';

let _client: RedisType | null = null;

/**
 * Returns the shared ioredis client, creating it on first call (lazy init).
 *
 * @returns {RedisType} The shared Redis client instance.
 */
export function getRedisClient(): RedisType {
    if (!_client) {
        _client = new Redis({
            host: process.env.REDIS_HOST || 'localhost',
            port: parseInt(process.env.REDIS_PORT || '6379', 10),
            maxRetriesPerRequest: null,
            lazyConnect: true,
        });
        _client.on('connect', () => log.info('Redis connected', { host: process.env.REDIS_HOST, port: process.env.REDIS_PORT }));
        _client.on('error', (err) => log.error('Redis error', { error: err }));
    }
    return _client;
}

export default getRedisClient();
```

**JavaScript — generate `utilities/ioRedis.js` (see below)**

---

## Dependencies to Import

- `ioredis` — imported as `IORedis` (capital letters). The Redis client
  library.
- `../logger/logging` — imported as `log`. Used for connection event
  and error logging.

---

## Lazy Connection Pattern

The Redis client is created lazily — the connection is not established
at module load time. This prevents startup failures when Redis is not
yet running and allows the rest of the service to load normally.
The connection is established on first actual command.

### Module-level private variable
```javascript
let _client = null;
```

### getRedisClient() — factory function

**Purpose**: Returns the shared Redis client, creating it on first call.

**Flow**:
1. If `_client` is not null — return it immediately (already created).
2. Create `new IORedis` with:
   - `host` — `process.env.REDIS_HOST`
   - `port` — `parseInt(process.env.REDIS_PORT, 10)`
   - `maxRetriesPerRequest: null` — safe default for BullMQ compat;
     also prevents ioredis from throwing commands during reconnect.
   - `lazyConnect: true` — do not connect at instantiation time.
     Connection happens on first command automatically.
3. Register event listeners on the client:
   - `'connect'` — log at info level: "Redis connected" with host/port.
   - `'error'` — log at error level: "Redis error" with the error object.
     Do NOT re-throw inside the event handler — ioredis handles reconnection.
4. Store in `_client`. Return `_client`.

### Exported default

Export the result of `getRedisClient()` as the default export so all
existing callers continue to work with `const redis = require('../utilities/ioRedis')`:

```javascript
module.exports = getRedisClient();
```

This means the client is created once at the time the first `require`
of this module occurs — which is when the first middleware that needs
Redis actually loads. All subsequent `require` calls return the cached
module (Node.js module cache), so `getRedisClient()` only ever runs once.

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

## What This File Does NOT Do

- Does not define any Redis helper functions — raw ioredis methods are
  used directly by callers
- Does not implement retry logic beyond ioredis built-in reconnection
- Does not expire keys — TTL decisions belong to the caller
- Does not implement pub/sub — that would be a separate connection
  instance if needed
- Does not crash the process on Redis unavailability — `lazyConnect`
  lets the service start; Redis errors surface through the error event