---
type: task
name: generate-rateLimiter
agent: nodejs-agent
---

# File: middleware/rateLimiter.js

## Purpose
Production-grade rate limiting middleware using express-rate-limit.
Prevents abuse by limiting the number of requests a single IP address
can make within a configurable time window. All configuration values
come from environment variables — nothing is hardcoded. When the limit
is exceeded, the response follows the same shape and language system
as all other responses in the service.

---

## Language Branch

Read `context.current_init.language` (or `context.services[name].language`).

**TypeScript — generate `middleware/rateLimiter.ts`:**
```typescript
import rateLimit from 'express-rate-limit';

export const rateLimiter = rateLimit({
    windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS || '900000', 10),
    max: parseInt(process.env.RATE_LIMIT_MAX || '100', 10),
    standardHeaders: true,
    legacyHeaders: false,
});
```

**JavaScript — generate `middleware/rateLimiter.js` (existing behavior — see below)**

---

## Dependencies to Import

- `express-rate-limit` — the rate limiting library. Imported as
  `rateLimit`.
- `../utilities/response` — imports `sendResponse` to send the
  limit-exceeded response in the correct format with translation support.
- `../logger/logging` — imports `log` for logging limit violations.

---

## Environment Variables Required

The following variables must exist in `.env` and be read by this file:

- `RATE_LIMIT_WINDOW_MS` — the time window in milliseconds. Example:
  `900000` for 15 minutes. If not set, default to `900000`.
- `RATE_LIMIT_MAX` — maximum number of requests allowed per IP within
  the window. Example: `100`. If not set, default to `100`.

Add both of these to the `.env` template in nodejs-agent.

---

## Functions

---

### rateLimiter (exported middleware)

**Purpose**: Creates and exports a configured express-rate-limit
middleware instance. Applied globally in route_manager.js before
all other middleware.

**Configuration**:

1. Read `RATE_LIMIT_WINDOW_MS` from `process.env`. Parse as integer.
   Use default `900000` if absent or not a valid number.

2. Read `RATE_LIMIT_MAX` from `process.env`. Parse as integer.
   Use default `100` if absent or not a valid number.

3. Set `standardHeaders: true` — this sends `RateLimit-*` headers in
   responses so clients can see their remaining quota. This is the
   modern standard header format (RFC draft).

4. Set `legacyHeaders: false` — disables the older `X-RateLimit-*`
   headers. Only one format should be active at a time.

5. Set `handler` — a custom async function called when a request exceeds
   the limit. This replaces the default express-rate-limit plain text
   response with the service's standard response format.

   The handler receives `(req, res)`.

   Inside the handler:
   - Log at warning level: the IP address (`req.ip`), the path
     (`req.path`), and a message indicating rate limit exceeded.
   - Call `sendResponse` from `utilities/response.js` with:
     - `req` — pass through (req.lang must be set by extractLanguage
       which runs before this handler fires, so translation works)
     - `res` — pass through
     - `statusCode` — `429`
     - `responseCode` — `"0"`
     - `messageKeyword` — `"rest_keywords_rate_limit_exceeded"`
     - `messageComponents` — `{}`
     - `responseData` — `null`

6. Set `keyGenerator` to use `req.ip` as the rate limit key. This is
   the default behavior but must be explicitly set to document intent.
   Each unique IP address gets its own counter.

7. Set `skip` to a function that always returns false. This means no
   requests are ever skipped. If future bypass logic is needed (e.g.
   internal health check endpoints), it goes here.

---

## Export
```
module.exports = rateLimiter
```

Exported as a single middleware function, not wrapped in an object.
Used in route_manager.js as:
`router.use('/', asyncHandler(rateLimiter))`

---

## Language File Requirement

Add this key to all language files (`languages/en.js` etc.):
```
rest_keywords_rate_limit_exceeded: "Too many requests. Please try again later."
```

---

## What This File Does NOT Do

- Does not use Redis for distributed rate limiting — uses in-memory
  store only (the default for express-rate-limit). This is correct for
  single-instance deployments. If multi-instance is needed in future,
  a Redis store can be plugged in here.
- Does not apply different limits to different routes — one global limit
  for all routes. Per-route limits are out of scope.
- Does not whitelist any IPs — all IPs are treated equally.
- Does not log every request — only logs when a limit is exceeded.