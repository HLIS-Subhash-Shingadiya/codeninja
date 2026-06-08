---
type: task
name: generate-response
agent: nodejs-agent
---

# File: utilities/response.js

## Purpose
Single function responsible for building and sending every HTTP response
in the service. No route handler or middleware calls `res.json()` or
`res.status()` directly — all responses go through this file.
Handles translation resolution, conditional encryption, and consistent
response shape in one place.

---

## Language Branch

Read `context.current_init.language` (or `context.services[name].language`).

**TypeScript — generate `response.ts`:**
```typescript
import { Request, Response } from 'express';

/**
 * Sends a standardized API response, encrypting if transport is encrypted.
 *
 * @param {Request} req - Express request object.
 * @param {Response} res - Express response object.
 * @param {number} code - Response code: 1 = success, 0 = error, -1 = session expired.
 * @param {string} messageKey - Localization key for the message.
 * @param {unknown[]} data - Response data array.
 * @returns {Response} The Express response.
 */
export function sendResponse(req: Request, res: Response, code: number, messageKey: string, data: unknown[]): Response {
    // implementation same as JS variant
}
```

**JavaScript — generate `response.js` (existing behavior — see below)**

---

## Dependencies to Import

- `../utilities/encryption` — imports `encrypt` only
- `localizify` — imports `{ default: localizify }` and `{ t }` separately.
  Both are needed — localizify for setLocale/add calls, t for translation.
- All language files from `../languages/` — imported individually the
  same way headerValidator does. Agent generates one require line per
  language in `context.services[<n>].supported_languages`.
  Build a `languageMap` object at module load mapping code to object.
- `../logger/logging` — imports `log`

---

## Module-Level Constants

### languageMap
Built once at module load time. Maps language code strings to their
imported language objects. Identical in structure to the languageMap
in headerValidator.js — both read SUPPORTED_LANGUAGES from process.env
and import the same language files.
Example: `{ "en": en, "ar": ar }`
Used by `getMessage` to look up the correct language object before
calling localizify.add and setLocale.

### DEFAULT_LANGUAGE
Read `process.env.DEFAULT_LANGUAGE` once at module load.
Used by `getMessage` as fallback when the requested lang code is
not found in languageMap.

### ENCRYPTED_TRANSPORT
Read `process.env.ENCRYPTED_TRANSPORT` once at module load.
Parse it as a boolean: the string `"true"` becomes `true`, anything
else becomes `false`. Store as a module-level constant.
This is checked on every `sendResponse` call to decide whether to
encrypt the outgoing payload.

### RESPONSE_MODE
Read `process.env.RESPONSE_MODE` once at module load.
Valid values: `"http"` | `"company"`. Default to `"company"` if unset.
This determines what value goes in the response body's `code` field:

- `"http"` mode — `code` echoes the HTTP status code integer.
  The client reads `code === 200` for success, `code === 401` for auth
  errors, etc. No internal 0/1 values are used.

- `"company"` mode — `code` uses internal string values:
  `"1"` for success, `"0"` for failure, `"-1"` for auth error.
  The HTTP status code is still sent correctly on the wire — this
  only controls the body field.

---

## Functions

---

### sendResponse(req, res, statusCode, responseCode, messageKeyword, messageComponents, responseData)

**Purpose**: The single exit point for all API responses. Resolves the
message keyword to a translated string, builds the standard response
shape, conditionally encrypts the payload, and sends the HTTP response.

**Parameters**:
- `req` — Express request object. Used to read `req.lang` for translation
  locale. Must have `req.lang` set by `extractLanguage` before this is
  called.
- `res` — Express response object. Used to call `.status().json()`.
- `statusCode` — HTTP status code integer. e.g. `200`, `401`, `500`.
- `responseCode` — application-level code. In `"company"` mode this is
  a string: `"1"` success, `"0"` failure, `"-1"` auth error. In `"http"`
  mode this parameter is ignored — the code field is derived from
  `statusCode` instead.
- `messageKeyword` — translation key string from the language file.
  e.g. `"rest_keywords_invalid_api_key"`. Never a raw message string.
- `messageComponents` — plain object for keyword interpolation.
  e.g. `{ name: "John" }`. Pass empty object `{}` when no interpolation
  needed. Never null.
- `responseData` — the data payload to include. Pass `null` when there
  is no data to return (error responses, auth failures).

**Flow**:

1. Resolve the message string:
   Call `getMessage(req.lang, messageKeyword, messageComponents)`.
   Store result as `message`.

2. Determine the `code` value for the response body:
   - If `RESPONSE_MODE === "http"` → `code = statusCode` (integer)
   - If `RESPONSE_MODE === "company"` → `code = responseCode` (string)

3. Build the response shape:
   Always include: `{ code, message }`
   If `responseData` is not null — add `data: responseData` to the object.
   If `responseData` is null — omit the `data` key entirely. Do not send
   `data: null`.

4. Check `ENCRYPTED_TRANSPORT`:
   If `true` — call `encrypt(responseShape)` from `utilities/encryption.js`.
   Send the result directly as the response body:
   `res.status(statusCode).json(encryptedString)`
   Note: the entire encrypted cipher string becomes the JSON body — the
   client receives a JSON string value, not a JSON object.

   If `false` — send the plain response shape object directly:
   `res.status(statusCode).json(responseShape)`

5. Log at info level: statusCode, code value used, messageKeyword.
   Do not log responseData — it may contain sensitive information.

6. This function is async because `getMessage` involves localizify
   operations. Use await internally.

---

### getMessage(lang, keyword, components)

**Purpose**: Resolves a translation keyword to a human-readable string
using localizify. Internal helper — not exported.

**Parameters**:
- `lang` — language code string from `req.lang`. e.g. `"en"`, `"ar"`.
- `keyword` — translation key string.
- `components` — interpolation object.

**Flow**:

1. Load the language object for the requested language:
   Read the `languageMap` from `headerValidator` — but since
   `getMessage` lives in `response.js` which cannot import
   `headerValidator` (circular dependency), the language registration
   is done inline here instead.

   Call `localizify.add(lang, languageObject)` to register the
   translations for this language code. The `languageObject` must be
   loaded from the languages directory.

   How to load the language object:
   At module load time in response.js, build a `languageMap` the same
   way headerValidator does — import each language file individually
   based on `process.env.SUPPORTED_LANGUAGES` and map them by code.
   Use this map in `getMessage` to look up the correct language object.

   If `lang` is not found in the map — fall back to DEFAULT_LANGUAGE.

2. Call `localizify.setLocale(lang)` to activate this language.
   This must happen before every `t()` call — not just once at
   request start. This makes getMessage self-contained and safe
   under concurrent requests where multiple locales may be active.

3. Call `t(keyword, components)`.

4. Return the result string.

5. If `t()` returns the keyword string unchanged — the key does not
   exist in the language file. Return the keyword as-is. Log at debug
   level so missing keys are visible during development.

6. This function is synchronous internally but declared async for
   consistency with `sendResponse`.

---

## Export
```
module.exports = { sendResponse, getMessage }
```

`getMessage` is exported so that files outside the request lifecycle
(such as `notification.js`) can resolve translation keywords without
importing localizify directly. Any file that needs a translated string
must use `getMessage` — never call `t()` or `localizify` directly.

---

## What This File Does NOT Do

- Does not import or use `req.body` — response only, never reads body
- Does not make database queries
- Does not import language files directly — relies on localizify state
  set by `extractLanguage`
- Does not decide what HTTP status code to use — that is the caller's
  responsibility
- Does not catch errors from `encrypt()` — if encryption fails the
  response will fail. This is correct behavior — a broken encryption
  setup should surface immediately, not be swallowed silently