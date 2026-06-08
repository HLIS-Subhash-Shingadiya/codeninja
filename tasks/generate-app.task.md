---
type: task
name: generate-app
agent: nodejs-agent
---

# File: app.js

## Purpose
Express application entry point. Loads environment variables, configures
all middleware in the correct order, registers versioned routes, and starts
the HTTP server. This is the first file Node.js executes when the service
starts.

---

## Language Branch

Read `context.current_init.language` (or `context.services[name].language`).

**TypeScript — generate `app.ts` + `server.ts`:**

`app.ts`:
```typescript
import express, { Application } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import dotenv from 'dotenv';

dotenv.config();

const app: Application = express();

app.use(cors({ origin: process.env.ALLOWED_ORIGINS?.split(',') }));
app.use(helmet());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

export default app;
```

`server.ts` (entry point):
```typescript
import app from './app';
import { router as v1Router } from './modules/v1/route_manager';

app.use('/api/v1', v1Router);

const PORT = parseInt(process.env.PORT || '3000', 10);
app.listen(PORT, () => {
    console.log(`[${process.env.PROJECT_NAME}] running on port ${PORT}`);
});
```

**JavaScript — generate `app.js` (existing behavior — see below)**

---

## Dependencies to Import

- `dotenv` — called as `require('dotenv').config()` on the very first
  line before any other import. This ensures all process.env values are
  available to every module that loads after it.
- `express` — the web framework.
- `cors` — only imported if `client_type == "reactjs"`. Mobile/app
  clients do not use browser CORS. If `client_type == "app"` — do not
  import or use cors at all.
- `./logger/logging` — imported as `log`. Used for startup success and
  startup failure messages only.
- `./modules/v1/route_manager` — the versioned router that mounts all
  module routes and runs the middleware chain.

No other imports. app.js does not import headerValidator, encryption,
response, or any module directly — those are all handled inside
route_manager.

---

## CORS Configuration (client_type == "reactjs" only)

When `client_type == "reactjs"`, CORS must be configured with an allowed
origins list read from environment variables.

The allowed origins list is built from `process.env.ALLOWED_ORIGINS`.
This value is a comma-separated string in `.env`. Parse it by splitting
on commas and trimming each entry. Store as an array.

Always include `http://localhost:3000` and `http://127.0.0.1:3000` in
the allowed origins list in addition to whatever is in the environment
variable. These are development defaults and must always be present.

The CORS configuration function receives `origin` and `callback`:
- If `origin` is undefined or null — allow the request. This covers
  server-to-server calls and tools like Postman/curl that send no Origin
  header.
- If `origin` is in the allowed origins array — call `callback(null, true)`.
- If `origin` is not in the list — call `callback(new Error('Not allowed
  by CORS'))`. Do not send a response here — Express handles the error.

Set `credentials: true` in the CORS options. This allows the client to
send cookies and authorization headers in cross-origin requests.

When `client_type == "app"` — skip CORS entirely. No import, no
configuration, no `app.use(cors(...))` line.

---

## Body Parser Configuration

The body parser setup depends on `encrypted_transport`:

If `encrypted_transport == true`:
  The entire request body is an encrypted cipher string — it arrives as
  plain text, not as a JSON object. Express must be configured to parse
  it as text first so the decryption middleware receives a string.
  Apply in this order:
  1. `express.text()` — parses body as a raw string regardless of
     Content-Type. This catches the encrypted payload.
  2. `express.json()` — still included as fallback for any internal or
     tooling requests that send JSON directly.
  3. `express.urlencoded({ extended: false })` — for form submissions.

If `encrypted_transport == false`:
  Request bodies are plain JSON. Only apply:
  1. `express.json()`
  2. `express.urlencoded({ extended: false })`
  Do not apply `express.text()` — it would interfere with JSON parsing.

---

## Middleware and Route Registration Order

Apply middleware and routes in this exact sequence:

1. Body parsers (as described above based on encrypted_transport)
2. CORS (if client_type == "reactjs")
3. Route registration: `app.use('/api/v1', route_manager)`

The headerValidator middleware chain (extractLanguage, validateApiKey,
validateToken, decryptRequest) is NOT applied in app.js. It is applied
inside route_manager.js. app.js only applies global infrastructure
middleware — body parsing and CORS.

---

## Server Startup

Define an async function called `launchApp`. This is the only async
function in the file.

Inside `launchApp`:
1. Read the port from `process.env.PORT`. If not set, use a fallback
   default port from `process.env.PROJECT_NAME` context — agent reads
   `context.services[<name>].port` and uses it as the hardcoded fallback.
   Never use an arbitrary number like 3000 or 7001 — always use the
   port from context.
2. Call `app.listen(port, callback)`. In the callback — call
   `log.info` with the service name and port number. Use
   `process.env.PROJECT_NAME` for the service name in the log message.
3. Wrap in try/catch. On any error — call `log.critical` with the
   service name and error object, then call `process.exit(1)`.

Call `launchApp()` at the bottom of the file. No export — this file
is never required by another file.

---

## .env additions required by this file

Add to the `.env` template in nodejs-agent:
```
ALLOWED_ORIGINS=https://yourfrontend.com,https://yourstaging.com
```
This key is only relevant when `client_type == "reactjs"`. When
`client_type == "app"` this line is omitted from `.env`.

---

## What This File Does NOT Do

- Does not import or configure helmet — security headers are not applied
  at this level in this codebase
- Does not define any routes directly — all routes go through route_manager
- Does not import headerValidator — middleware chain is route_manager's
  responsibility
- Does not handle errors globally with `app.use((err, req, res, next)=>{})`
  — errors propagate through the asyncHandler wrapper in route_manager
- Does not export `app` — this file is the entry point, not a module