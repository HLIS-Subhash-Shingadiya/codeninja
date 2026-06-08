---
type: task
name: generate-model
agent: nodejs-agent
---

# File: modules/v1/<ModuleName>/<module>_model.js

## Purpose
Contains all business logic and all database queries for a single API
module. No Express objects (req, res, next) exist in this file. Every
function receives plain parameters and returns a plain object with a
fixed three-key shape. The route.js file calls these functions and passes
the results directly to sendResponse.

This file is generated fresh for every `@create-api` command. The agent
reads `context.current_api` and `context.db.schema` to know the module
name, primary table, and available columns.

---

## ORM Branch

Read `context.db.orm` before generating the model file.

### If `orm == "prisma"` — generate Prisma-based model

Import from the `config/prisma` singleton. Use Prisma Client API. Never use raw SQL.

Example model function (JavaScript):
```javascript
const prisma = require('../../config/prisma');
const { hashPassword, verifyPassword } = require('../../utilities/hashing');

/**
 * Registers a new user with hashed password.
 *
 * @param {Object} request - Decrypted request body.
 * @param {number} user_id - Authenticated user ID (0 for public endpoint).
 * @param {string} user_type - Authenticated user type.
 * @returns {Promise<Object>} Standard response: { responsecode, responsemsg, responsedata }
 */
async function registerUser(request, user_id, user_type) {
    const hashedPassword = await hashPassword(request.password);
    const user = await prisma.users.create({
        data: { email: request.email, password: hashedPassword, status: 1 },
        select: { id: true, email: true }
    });
    return { responsecode: 1, responsemsg: 'register_success', responsedata: user };
}

module.exports = { registerUser };
```

Prisma model naming rules:
- `tbl_users` → `prisma.users` (strip `tbl_` prefix, keep lowercase in queries)
- Always use `select` to specify returned columns — never return all columns
- Passwords: always call `hashPassword()` / `verifyPassword()` from utilities/hashing

### If `orm == "none"` — generate raw SQL model (existing behavior)

Continue with parameterized SQL queries as per the rest of this task file.

---

## Dependencies to Import

- `../../../config/database` — imported as `con`. Used for all DB
  queries.
- `../../../config/constants` — imported as `GLOBALS`. Used for any
  constants needed in business logic.
- `../../../config/common` — imported as `common`. Used for generic
  helpers like createRecords, updateRecords, randomOtpGenerator,
  generateSessionCode.
- `../../../config/template` — imported as `template`. Used when this
  module sends emails.
- `../../../utilities/notification` — imported as `notification`. Used
  when this module sends emails, SMS, or push notifications.
- `../../../utilities/encryption` — imported as `{ encrypt, decrypt }`.
  Used for password encryption and any field-level encryption. Never
  use crypto-js or cryptlib directly.
- `../../../logger/logging` — imported as `log`.
- `pg-format` — imported as `format`. Used for dynamic query building.
- `dayjs` — imported as `dayjs`, with UTC plugin extended at module top:
  ```javascript
  const dayjs = require('dayjs');
  const utc = require('dayjs/plugin/utc');
  dayjs.extend(utc);
  ```
  Use `dayjs.utc()` for all UTC date operations. Replaces moment.

Only import what is actually used. During `@initialize-project` when
generating the default test model, only import `log` and `GLOBALS`.

---

## Return Value Contract

Every function in the model returns a plain object with exactly these
three keys:
```
{
  responsecode: "1" | "0",
  responsemsg: { keyword: "...", components: {} },
  responsedata: <data object> | null
}
```

- `responsecode` — string `"1"` for success, string `"0"` for any
  failure condition including expected business failures (user not found,
  wrong password, etc.).
- `responsemsg` — object with `keyword` (translation key string from
  languages/en.js) and `components` (interpolation object, empty `{}`
  when no interpolation needed).
- `responsedata` — the data to return to the client, or `null` when
  there is nothing to return (e.g. logout, status updates).

This contract is fixed. Route.js destructures exactly these three keys.
Never return additional keys. Never throw from a model function —
catch all errors and return the failure shape.

---

## Default Test Function (generated during @initialize-project)

When the model file is first generated as part of
`@initialize-project`, it contains one default function that the
default test route in route.js calls.

**Function**: `async getTest(request)`

**Parameters**: `request` — the request object passed from route.js.
Not used in the default implementation.

Every model function — including the default getTest — must have a
JSDoc comment block directly above it following the format defined
in nodejs-agent.md Code Style Standards.

**Flow**:
1. Log at info level: module name + "getTest called"
2. Return success shape:
   - `responsecode`: `"1"`
   - `responsemsg`: `{ keyword: "rest_keywords_success", components: {} }`
   - `responsedata`: `{ message: "Module is working correctly", module: "<ModuleName>" }`

---

## Function Pattern for Generated Functions (used by @create-api)

Every function generated by `@create-api` follows this pattern:

### Function signature
`async <functionName>(request, user_id, user_type)`

- `request` — plain object containing the request data. For GET routes
  this is query/path params. For POST routes this is the decrypted body.
- `user_id` — the authenticated user's ID passed from route.js. Always
  present on protected routes. Use `0` as default for public routes.
- `user_type` — the authenticated user's type. Always present on
  protected routes.

### General function flow pattern

1. Log at info level at the start of the function with function name
   and relevant request fields. Never log passwords or sensitive data.

2. Perform all database operations using `con.query(text, params)` with
   parameterized queries. Never concatenate user input into query strings.
   Column names referenced in queries must come from
   `context.db.schema.tables[primaryTable].columns` — never invented.

3. Build the response data object from query results. Only include
   fields the client actually needs — never return raw database rows
   with all columns if only some are needed.

4. Return the three-key response shape on all paths — both success and
   expected failure. Wrap in try/catch. In the catch block — log at
   error level with function name and error, then return the failure
   shape with keyword `rest_keywords_something_went_wrong`.

## Password Handling in Model Files

When a query involves a password column (login, register, change-password):

**On registration / password save (JavaScript):**
```javascript
const { hashPassword } = require('../../utilities/hashing');
// ...
const hashedPassword = await hashPassword(request.password);
// Store hashedPassword in DB — NEVER store request.password directly
```

**On login / password verify (JavaScript):**
```javascript
const { verifyPassword } = require('../../utilities/hashing');
// ...
const isMatch = await verifyPassword(request.password, dbRow.password);
if (!isMatch) {
    return { responsecode: 0, responsemsg: 'invalid_credentials', responsedata: [] };
}
```

**TypeScript imports:**
```typescript
import { hashPassword, verifyPassword } from '../../utilities/hashing';
```

NEVER call `encrypt()` or `decrypt()` from `encryption.js` for password fields.
NEVER store the raw plaintext password.
NEVER store an AES-encrypted password — AES is reversible and not safe for password storage.

### Session generation (login/signup)
When a function completes a successful login or signup:
- Call `await common.generateSessionCode(user_id, user_type)` to get
  the JWT token.
- Include the token in `responsedata`.
- Never generate JWT tokens directly in the model — always use common.

### Notification sending
When a function needs to send an email:
1. Call the relevant template function from `config/template.js` using
   the callback pattern: `template.<templateName>(data, (html) => { ... })`
2. Inside the callback, call `notification.sendEmail(to, subject, html)`.
3. Do not await the notification — fire and forget. Notification failure
   must never block the API response.

---

## Module Object Name Convention

The model object is named after the module in PascalCase.
Example: module `Auth` → object named `Auth`.
Example: module `Products` → object named `Products`.

---

## Export
```
module.exports = <ModuleName>
```

---

## What This File Does NOT Do

- Does not import express — no router, no req, no res, no next
- Does not call sendResponse — returns data, never sends HTTP responses
- Does not import headerValidator — no middleware in model files
- Does not call crypto-js or cryptlib directly — uses encryption.js
- Does not use hardcoded strings for messages — always uses keyword
  strings that exist in languages/en.js
- Does not throw — all errors are caught and returned as failure shape
- Does not invent column names — always reads from context.db.schema