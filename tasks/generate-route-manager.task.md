---
type: task
name: generate-route-manager
agent: nodejs-agent
---

# File: modules/v1/route_manager.js

## Purpose
The versioned router that sits between app.js and all module route files.
It applies the full middleware chain in the correct order to every request,
then delegates to each module's route.js. It is the single place where
middleware is mounted and where module routes are registered. Adding a
new module means adding exactly one line to this file.

---

## Language Branch

Read `context.current_init.language` (or `context.services[name].language`).

**TypeScript — generate `route_manager.ts`:**
```typescript
import { Router } from 'express';
import { rateLimiter } from '../../middleware/rateLimiter';
import {
    extractLanguage,
    validateApiKey,
    validateAuthToken,
    decryptRequest
} from '../../middleware/headerValidator';
import <ModuleName>Router from './<ModuleName>/route';

const router = Router();

router.use(rateLimiter);
router.use(extractLanguage);
router.use(validateApiKey);
// router.use(validateAuthToken); // uncomment for protected routes
router.use(decryptRequest);
router.use('/<path>', <ModuleName>Router);

export { router };
```

**JavaScript — generate `route_manager.js` (existing behavior — see below)**

---

## Dependencies to Import

- `express` — for `express.Router()`.
- `../../middleware/headerValidator` — imported as `middleware`. Three or four middleware functions depending on encrypted_transport value.
- `../../middleware/rateLimiter` — imported as `rateLimiter`. Applied
  as the first middleware in the chain.
- One import per module route file. Each import follows the pattern:
  `require('./<ModuleName>/route')`. Agent generates one line per
  module in `context.services[<name>].modules`.
  During `@initialize-project` when no modules exist yet, this section
  is empty — no module imports, no route registrations.

---

## asyncHandler Utility

Define a local utility function called `asyncHandler` at the top of
the file after the imports.

Purpose: wraps any async middleware or route handler function in a
try/catch that passes errors to Express's `next` function. This prevents
unhandled promise rejections from crashing the process when an async
middleware throws.

Behavior: accepts a function `fn`. Returns a new function that accepts
`(req, res, next)`. Inside, it calls `Promise.resolve(fn(req, res, next))`
and chains `.catch(next)`. Any thrown error or rejected promise is
forwarded to Express's error handling via `next`.

This utility is defined locally in this file only. It is not exported
and not imported from elsewhere.

---

## Middleware Chain

Apply the middleware chain using `router.use('/', ...)` in this exact
order. Every middleware is wrapped with `asyncHandler`:

1. `rateLimiter` — must be first. Rejects over-limit requests before
   any other processing.
2. `middleware.extractLanguage` — language detection and localizify
   setup. Must run before any function that sends a response, so that
   translation is available to all subsequent middleware.
3. `middleware.validateApiKey` — API key check. Runs after language
   extraction so that the 401 response is translated correctly.
4. `middleware.validateToken` — JWT and Redis version check. Runs after
   API key so that unauthenticated routes bypass correctly.
5. If `encrypted_transport == true` → apply `middleware.decryptRequest`
   as the last item in the chain.
   If `encrypted_transport == false` → this line does not exist.
   The chain ends at validateToken.

All five use `router.use('/', asyncHandler(...))` with the `/` path.
This applies them to every route registered on this router.

---

## Route Registration

After the middleware chain, register each module's router using
`router.use('/<modulename>/', <moduleRouter>)`.

Route name convention:
- Use lowercase
- Use the module name as the route segment directly
- No version prefix here — the version is already in the mount path
  from app.js (`/api/v1`)
- No comments on route registration lines — the module name and
  path are fully self-documenting at this level.
  Exception: add a file-level comment header as the first line
  of the file per Code Style Standards in nodejs-agent.md.

Example pattern (for an Auth module):
`router.use('/auth/', auth)`

---

## Generation vs Update Mode

### Mode 1 — Generation (called from @initialize-project)
The route registration section starts empty — no module imports,
no router.use lines for routes. The middleware chain is written
in full. This is a complete file write. Safe because the file
does not exist yet.

### Mode 2 — Append (called from @create-api)
NEVER rewrite route_manager.js when adding a new module.
Instead perform two precise surgical insertions:

**Insertion 1 — Import line**
Read the file. Find the last `require(` line in the imports block
at the top of the file. Insert one new line immediately after it:
`const <ModuleName> = require('./<ModuleName>/route');`

Use the module name in camelCase for the variable name.
Example: module "Products" → `const Products = require('./Products/route');`

**Insertion 2 — Route registration line**
Read the file. Find the last `router.use(` line in the route
registration block. Insert one new line immediately after it:
`router.use('/<modulename>/', <ModuleName>);`

Use lowercase for the route segment, camelCase for the variable.
Example: `router.use('/products/', Products);`

**Safety Rules for Append Mode:**
- Read the file first — always verify it exists before editing
- Never touch the middleware chain lines — only the imports block
  and the route registration block
- Never remove or reorder existing lines
- Never add comments
- If the module is already registered (duplicate check) — skip
  silently, do not add it again
- The two insertions happen sequentially — import first,
  then route registration

**Duplicate Detection:**
Before inserting, scan the file for:
- An existing require line containing the module name
- An existing router.use line containing the module path
If either exists → this module is already registered.
Log at info level: "Module [name] already registered in
route_manager.js — skipping." Do not modify the file.

---

## File Header

The first line of route_manager.js must be:
```javascript
// Mounts all module routers and applies the global middleware chain.
```

---

## Export
```
module.exports = router
```

---

## What This File Does NOT Do

- Does not define any route handlers directly — all handlers live in
  module route.js files
- Does not import encryption, response, or validator utilities — those
  are used inside route.js and middleware files
- Does not apply middleware selectively per route — all middleware
  applies to all routes. Per-route middleware (like decryptRequest for
  specific endpoints) is applied inside the module's route.js
- Does not version routes itself — versioning is done by the mount
  path in app.js
- Does not contain any comments on route registration lines — route
  names are self-documenting per the module naming convention