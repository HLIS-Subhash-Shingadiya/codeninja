---
applyTo: "**/*.js,**/*.ts"
---

# codeninja — NodeJS Standards (v4.0)

## The 2-Layer Rule (absolute)
- `route.js/ts` — HTTP only: validation, middleware, `res.json()` via sendResponse
- `<module>_model.js/ts` — DB only: queries, business logic, never `res.json()`

## Middleware Order (never change)
```
rateLimiter → extractLanguage → validateApiKey → [auth if protected] → decryptRequest → routeHandler
```

## Response Contract
```javascript
sendResponse(req, res, 1, 'success_key', data)    // success
sendResponse(req, res, 0, 'error_key', [])          // error
sendResponse(req, res, -1, 'session_expired', [])   // auth expired → frontend logout
```

## Password Hashing (v4.0 — CRITICAL)
- NEVER use `encryption.js` for passwords — reversible AES is a security vulnerability
- ALWAYS use `utilities/hashing.js`: `hashPassword(plain)` to store, `verifyPassword(plain, hash)` to check
- Import: `const { hashPassword, verifyPassword } = require('../../utilities/hashing')`
- TypeScript: `import { hashPassword, verifyPassword } from '../../utilities/hashing'`

## ORM Branch (v4.0)
Read `context.db.orm` before generating any model:
- orm="none": parameterized SQL with `$1`, `$2` placeholders via pg/mysql2/mongoose
- orm="prisma": `prisma.tableName.operation()` — import singleton from `config/prisma`, never `new PrismaClient()`
- Prisma table access: `tbl_users` → `prisma.users` (lowercase, strip `tbl_` prefix)

## TypeScript Support (v4.0)
Read `context.services[name].language`:
- "javascript": `.js` files, `require()`/`module.exports`, no tsconfig
- "typescript": `.ts` files, `import`/`export`, typed params, `tsconfig.json` in Wave 1

TypeScript patterns:
```typescript
// route.ts
import { Router, Request, Response } from 'express';
router.post('/path', async (req: Request, res: Response) => { ... });
export default router;

// _model.ts
export async function functionName(request: RequestType, user_id: number, user_type: string): Promise<object> { ... }
```

## Localizify Rules
- ONLY `headerValidator.js/ts` and `response.js/ts` may call `t()` directly
- All other files use `sendResponse()`, `getMessage()`, or `req.t("key")`

## Code Style
- JSDoc on every exported function (no exceptions)
- No inline `//` comments inside function bodies
- Route comment: `// POST /path — description` above each route handler
- No file-level header comments

## .env Keys (NodeJS service)
```
PORT=, API_KEY=, KEY=, IV=, ENCRYPTED_TRANSPORT=, SUPPORTED_LANGUAGES=,
DB_HOST=, DB_PORT=, DB_NAME=, DB_USER=, DB_PASSWORD=,
REDIS_HOST=, REDIS_PORT=,
DATABASE_URL= (Prisma only — replaces individual DB_* vars)
```

## Wave Generation Order
Before generating any file, read `.codeninja/tasks/generate-<name>.task.md`.

Wave 1: package.json, .env, .gitignore, README.md, config/constants, config/template, logger/logging, utilities/encryption, **utilities/hashing** (v4.0), languages/*, **tsconfig.json** (TS only, v4.0)
Wave 2: config/database OR config/prisma (v4.0 ORM branch), utilities/ioRedis, utilities/response
Wave 3: config/common, utilities/validator, utilities/notification, middleware/rateLimiter
Wave 4: middleware/headerValidator, modules/v1/<Name>/route, modules/v1/<Name>/_model, swagger_doc.json
Wave 5: modules/v1/route_manager, app.js/ts
Wave 6: Dockerfile, .dockerignore
