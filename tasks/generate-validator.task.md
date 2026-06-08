---
type: task
name: generate-validator
agent: nodejs-agent
---

# File: utilities/validator.js

## Purpose
Provides a single reusable function for validating Express request body
fields against a set of rules before the model function is called.
Used inside `route.js` files — called after decryption, before any
business logic. Returns a boolean so route handlers can exit early on
invalid input without throwing.

---

## Language Branch

Read `context.current_init.language` (or `context.services[name].language`).

**TypeScript — generate `utilities/validator.ts`:**
```typescript
import Validator from 'validatorjs';
import { Request, Response, NextFunction } from 'express';

/**
 * Validates request body against validatorjs rules; calls next() if valid, sends 400 if not.
 *
 * @param {Record<string, string>} rules - Validatorjs rule object.
 * @returns Express middleware function.
 */
export function checkValidationRules(rules: Record<string, string>) {
    return (req: Request, res: Response, next: NextFunction): void => {
        const validation = new Validator(req.body, rules);
        if (validation.fails()) {
            res.status(400).json({ status: 0, message: 'Validation failed', data: validation.errors.all() });
            return;
        }
        next();
    };
}
```

**JavaScript — generate `utilities/validator.js` (existing behavior — see below)**

---

## Dependencies to Import

- `validatorjs` — imported as `Validator` (capital V). This is the
  validation rules engine. Package name: `validatorjs`.
- `../utilities/response` — imports `sendResponse` to send the validation
  error response directly from this function
- `../logger/logging` — imports `log`

---

## Functions

---

### checkValidationRules(req, res, rules, keywords)

**Purpose**: Runs a set of validation rules against `req.body`. If any
rule fails, sends a 200 response with the first validation error message
and returns false. If all rules pass, returns true and the route handler
continues.

**Parameters**:
- `req` — Express request object. Body fields are read from `req.body`.
  `req.lang` must be set (by `extractLanguage`) for response translation.
  `req` is also passed to `sendResponse` for language resolution.
- `res` — Express response object. Passed to `sendResponse` if validation
  fails.
- `rules` — plain object defining validation rules per field.
  Format follows validatorjs syntax:
  e.g. `{ email: "required|email", password: "required|min:8" }`
- `keywords` — plain object mapping rule failure types to translation
  keyword strings.
  e.g. `{ "required.email": "rest_keywords_email_required" }`
  These keywords are resolved via localizify the same way all other
  messages are resolved. If a keyword mapping is not provided for a
  specific rule failure, the raw validatorjs error string is used as
  fallback.

**Flow**:

1. Instantiate the validator:
   Call `Validator.make(req.body, rules, keywords)`.
   This creates a validator instance with the body data, rules, and
   custom message keyword mappings.

2. Call `.fails()` on the validator instance.
   If it returns false — all rules passed. Log at info level: validation
   passed. Return `true` immediately.

3. If `.fails()` returns true — validation failed.
   Call `.getErrors()` on the instance. This returns an object where keys
   are field names and values are arrays of error message strings.
   Extract the first error: take the first key from the errors object,
   take the first string from its array. Store as `firstError`.

4. Log at error level: the field name and first error message.

5. Call `sendResponse` from `utilities/response.js`:
   - `req` — pass through
   - `res` — pass through
   - `statusCode` — `200`. Validation errors always return HTTP 200 with
     an application-level failure code. This is the established pattern
     in this codebase.
   - `responseCode` — `"0"` indicating failure
   - `messageKeyword` — pass `firstError` directly as the message.
     Note: unlike other `sendResponse` calls where a keyword is passed
     and resolved, here the error string from validatorjs may already be
     a resolved string if the keywords mapping resolved it, or it may be
     a raw rule description if no mapping was provided. Pass it as-is.
   - `messageComponents` — `{}`
   - `responseData` — `null`

6. Return `false` after calling `sendResponse`.
   The route handler must check the return value and return immediately
   if false — the response has already been sent.

7. This function is async because `sendResponse` is async. Always await
   the `sendResponse` call before returning false.

**Usage pattern in route.js** (description only, no code):
The route handler calls `checkValidationRules` with the rules object.
It awaits the result. If the result is false, it returns immediately.
If the result is true, it proceeds to call the model function.
This means validation is always the first operation inside a route
handler after decryption.

---

## Export
```
module.exports = { checkValidationRules }
```

---

## What This File Does NOT Do

- Does not define validation rules — those are defined inline in each
  `route.js` file where the context of required fields is known
- Does not access the database
- Does not read headers — only reads `req.body`
- Does not send success responses — only sends failure responses
  and returns a boolean
- Does not throw — returns false on validation failure, lets the route
  handler decide what to do next