---
type: task
name: generate-encryption
agent: nodejs-agent
---

# File: utilities/encryption.js

## SCOPE: Transport Encryption Only

`utilities/encryption.js` (or `.ts`) handles AES-256-CBC **transport encryption only**:
- Encrypting outgoing API response payloads
- Decrypting incoming encrypted request payloads
- Encrypting/decrypting session tokens for transmission

**This file does NOT handle passwords.** Password hashing is handled exclusively by
`utilities/hashing.js` (see task: generate-hashing). Never import encryption functions
for password storage. Never store an AES-encrypted password — passwords must be
bcrypt/argon2 hashed (one-way, irreversible).

---

## Language Branch

Read `context.current_init.language` (or `context.services[name].language`).

**TypeScript — generate `utilities/encryption.ts`:**
Same AES-256-CBC encrypt/decrypt functions as JS variant.
Use `import CryptoJS from 'crypto-js';` (or `import cryptlib from 'cryptlib';` for app client type).
All function signatures typed: `export function encrypt(data: unknown): string`
and `export function decrypt(ciphertext: string): unknown`.

**JavaScript — generate `utilities/encryption.js` (existing behavior — see below)**

---

## Purpose
Single source of truth for all encryption and decryption operations in the
service. All other files that need to encrypt or decrypt call this module.
No other file in the service imports crypto-js or cryptlib directly.
The active library is determined once at module load from context — the
rest of the codebase never needs to know which library is active.

---

## Dependencies to Import

Read `context.services[<name>].client_type` to determine which library
to import:

- If `client_type == "reactjs"`:
  Import `crypto-js` as `CryptoJS`

- If `client_type == "app"`:
  Import `cryptlib`

No other crypto imports. Never import both.

---

## Module-Level Constants

### key
Derived once at module load from `process.env.KEY`.

- If `client_type == "reactjs"`:
  Parse using `CryptoJS.enc.Utf8.parse(process.env.KEY)`.
  Result is a CryptoJS WordArray. Store as `key`.

- If `client_type == "app"`:
  Derive using `cryptlib.getHashSha256(process.env.KEY, 32)`.
  Result is a 32-byte derived key string. Store as `key`.

### iv
Derived once at module load from `process.env.IV`.

- If `client_type == "reactjs"`:
  Parse using `CryptoJS.enc.Utf8.parse(process.env.IV)`.
  Result is a CryptoJS WordArray. Store as `iv`.

- If `client_type == "app"`:
  Use `process.env.IV` directly as a plain string. Store as `iv`.

Both `key` and `iv` are module-level constants. They are never re-derived
on each function call. If `.env` values are missing at startup the module
will fail at load time — this is intentional and correct behavior.

---

## Functions

---

### encrypt(data)

**Purpose**: Takes any JavaScript value, serializes it, and returns an
AES-256-CBC encrypted cipher string. Called by `response.js` when
`ENCRYPTED_TRANSPORT` is true, and by any model function that needs to
encrypt a value before storing (e.g. passwords).

**Parameters**:
- `data` — any value: object, array, string, number. Never assume type.

**Flow**:

1. Call `JSON.stringify(data)` to serialize the input to a string.
   This handles all types uniformly including nested objects and arrays.

2. Encrypt the serialized string:

   - If `client_type == "reactjs"`:
     Call `CryptoJS.AES.encrypt(serialized, key, { iv, mode: CryptoJS.mode.CBC })`.
     Call `.toString()` on the result to get the Base64 cipher string.

   - If `client_type == "app"`:
     Call `cryptlib.encrypt(serialized, key, iv)`.
     Result is already a string.

3. Return the cipher string.

4. This function is synchronous. Do not make it async — there is no I/O.
   Callers that use await on it will still work, but the function itself
   should not be declared async.

---

### decrypt(cipherText)

**Purpose**: Takes an AES-256-CBC cipher string and returns the original
JavaScript value. Called by `headerValidator.js` for API key, token, and
request body decryption. Called by any route that receives encrypted input.

**Parameters**:
- `cipherText` — encrypted string produced by `encrypt()` or by the
  client-side counterpart (crypto-js in browser or cryptlib in app).

**Flow**:

1. Validate input: if `cipherText` is null, undefined, empty string, or
   not a string type — return `null` immediately without attempting
   decryption. Do not throw.

2. Decrypt the cipher string:

   - If `client_type == "reactjs"`:
     Call `CryptoJS.AES.decrypt(cipherText, key, { iv, mode: CryptoJS.mode.CBC })`.
     Call `.toString(CryptoJS.enc.Utf8)` on the result to get the
     plain UTF-8 string.

   - If `client_type == "app"`:
     Call `cryptlib.decrypt(cipherText, key, iv)`.
     Result is a plain string.

3. Call `JSON.parse()` on the decrypted string to restore the original
   JavaScript value.

4. Return the parsed value.

5. Wrap steps 2–4 in a try/catch. On any error — return `null`.
   Never throw from this function. Callers check for null return.
   Never log inside this function — logging is the caller's responsibility.

6. This function is synchronous. Do not make it async.

---

## Export
```
module.exports = { encrypt, decrypt }
```

No default export. Named exports only. Every file that imports this
module destructures exactly what it needs:
`const { encrypt, decrypt } = require('../utilities/encryption')`

---

## What This File Does NOT Do

- Does not read `req` or `res` — no Express objects
- Does not log — callers handle logging
- Does not throw — returns null on failure
- Does not conditionally skip encryption based on ENCRYPTED_TRANSPORT —
  that decision belongs to `response.js`. This file always encrypts
  when called.
- Does not import both crypto libraries — only the one matching
  client_type is imported