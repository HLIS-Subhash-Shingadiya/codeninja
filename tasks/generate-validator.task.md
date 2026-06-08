---
type: task
name: generate-validator
agent: nodejs-agent
---

# File: utilities/validator.js

## Purpose
Provides a single reusable function for validating Express request body
fields against a Zod schema before the model function is called.
Used inside `route.js` files — called after decryption, before any
business logic. Returns a boolean so route handlers can exit early on
invalid input without throwing.

---

## Language Branch

Read `context.current_init.language` (or `context.services[name].language`).

**TypeScript — generate `utilities/validator.ts`:**
```typescript
import { z, ZodSchema } from 'zod';
import { Request, Response } from 'express';
import { sendResponse } from './response';
import log from '../logger/logging';

/**
 * Validates req.body against a Zod schema. Sends failure response and
 * returns false if invalid. Returns true if valid.
 *
 * @param {Request} req - Express request object.
 * @param {Response} res - Express response object.
 * @param {ZodSchema} schema - Zod schema to validate against.
 * @returns {Promise<boolean>} True if valid, false if invalid (response already sent).
 */
export async function checkValidationRules(
    req: Request,
    res: Response,
    schema: ZodSchema
): Promise<boolean> {
    const result = schema.safeParse(req.body);
    if (result.success) {
        log.info('Validation passed');
        return true;
    }
    const firstError = result.error.errors[0];
    const errorMessage = `${firstError.path.join('.')}: ${firstError.message}`;
    log.error('Validation failed', { error: errorMessage });
    await sendResponse(req, res, 0, errorMessage, null);
    return false;
}
```

**JavaScript — generate `utilities/validator.js` (see below)**

---

## Dependencies to Import

- `zod` — imported as `{ z }`. The schema validation library.
  `const { z } = require('zod');`
- `./response` — imports `{ sendResponse }` to send the validation
  error response directly from this function.
- `../logger/logging` — imports `log`.

---

## Functions

---

### async checkValidationRules(req, res, schema)

**Purpose**: Validates `req.body` against a Zod schema. If validation
fails, sends a response with the first error message and returns false.
If validation passes, returns true and the route handler continues.

**Parameters**:
- `req` — Express request object. Body fields are read from `req.body`.
  `req.lang` must be set (by `extractLanguage`) for response translation.
- `res` — Express response object. Passed to `sendResponse` if validation
  fails.
- `schema` — a Zod schema object (e.g. `z.object({ email: z.string().email() })`).
  Defined inline in each `route.js` — not passed as a string rule set.

**Flow**:

1. Call `schema.safeParse(req.body)`.
   This returns `{ success: true, data: ... }` or
   `{ success: false, error: ZodError }`.
   Never throws.

2. If `result.success` is true — all rules passed. Log at info level:
   "Validation passed". Return `true` immediately.

3. If `result.success` is false — validation failed.
   Extract the first error: `result.error.errors[0]`.
   Build `errorMessage` string: `"<field>: <message>"` by joining
   `firstError.path` with `"."` and appending `firstError.message`.
   e.g. `"email: Invalid email"` or `"password: String must contain at
   least 8 character(s)"`.

4. Log at error level: `{ error: errorMessage }`.

5. Call `await sendResponse(req, res, 0, errorMessage, null)`.
   Response code `0` = failure. Message is the Zod error string directly
   — no keyword lookup needed, Zod messages are human-readable already.

6. Return `false`. The route handler checks this and returns immediately
   — the response has already been sent.

---

## Schema Definition Pattern (for route.js)

Route files define Zod schemas inline above the route handler:

**JavaScript:**
```javascript
const { z } = require('zod');

const loginSchema = z.object({
    email: z.string().email(),
    password: z.string().min(8),
});

// POST /login — Authenticates user and returns session token.
router.post('/login', async (req, res) => {
    const isValid = await checkValidationRules(req, res, loginSchema);
    if (!isValid) return;
    // ... model call
});
```

**TypeScript:**
```typescript
import { z } from 'zod';

const loginSchema = z.object({
    email: z.string().email(),
    password: z.string().min(8),
});
```

### Common Zod rule equivalents (for agent reference when generating schemas):

| Old validatorjs rule | Zod equivalent |
|---|---|
| `required` | `z.string()` (non-optional by default) |
| `required\|string` | `z.string()` |
| `required\|email` | `z.string().email()` |
| `required\|min:8` | `z.string().min(8)` |
| `required\|max:255` | `z.string().max(255)` |
| `required\|numeric` | `z.number()` or `z.coerce.number()` |
| `required\|integer` | `z.number().int()` |
| `required\|boolean` | `z.boolean()` |
| `sometimes\|string` | `z.string().optional()` |
| `required\|in:a,b,c` | `z.enum(['a', 'b', 'c'])` |
| `required\|array` | `z.array(z.unknown())` |

The `keywords` parameter from the old `checkValidationRules(req, res, rules, keywords)`
signature is removed — Zod generates human-readable error messages natively.

---

## Export
```
module.exports = { checkValidationRules }
```

---

## What This File Does NOT Do

- Does not define validation schemas — those are defined inline in each
  `route.js` file where the context of required fields is known
- Does not access the database
- Does not read headers — only reads `req.body`
- Does not send success responses — only sends failure responses
  and returns a boolean
- Does not throw — returns false on validation failure
- Does not use validatorjs string syntax (`"required|email"`) — all
  validation is Zod schema objects
