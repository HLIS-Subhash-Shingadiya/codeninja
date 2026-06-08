---
type: task
name: generate-react-api-client
agent: reactjs-agent
---

# File: src/api/apiClient.js

## Purpose
The single Axios instance used by all API calls in the application.
Handles request body encryption, session token injection, response
decryption, logout triggering, and network error handling. No other
file in the frontend communicates with the backend directly.

This file is the frontend equivalent of the backend's `headerValidator.js`
and `response.js` combined — it is the transport layer boundary.

---

## Dependencies to Import

- `axios` — HTTP client
- `crypto-js` as `CryptoJS` — AES-256-CBC encryption/decryption
- `{ logOutRedirectCall, showErrorMessage }` from
  `../pages/common/Utils` — developer-implemented utilities for
  logout redirect and toast/error display. The agent generates these
  import lines; the developer implements the functions.

---

## Module-Level Constants

### key
Derived once at module load from `process.env.REACT_APP_KEY`.
Parse using `CryptoJS.enc.Hex.parse(process.env.REACT_APP_KEY)`.
Result is a CryptoJS WordArray. Store as `key`.

### iv
Derived once at module load from `process.env.REACT_APP_IV`.
Parse using `CryptoJS.enc.Hex.parse(process.env.REACT_APP_IV)`.
Result is a CryptoJS WordArray. Store as `iv`.

Both are module-level constants. Never re-derive inside functions.

---

## Axios Instance

Create with `axios.create()`:
- `baseURL` — from `process.env.REACT_APP_BASE_URL`
- Static headers:
  - `api-key` — from `process.env.REACT_APP_API_KEY`
  - `Accept-Language` — `'en'`
  - `Content-Type` — `'text/plain'`

The `Content-Type: text/plain` is required because the encrypted body
is a cipher string, not JSON. The backend's Express app is configured
with `express.text()` to receive it this way.

---

## Request Interceptor

Applied via `axiosClient.interceptors.request.use`.

Responsibilities on the fulfilled path:
1. Encrypt `request.data` by calling `bodyEncryption(request.data, true)`
   and replacing `request.data` with the result. The `true` flag means
   the data should be JSON-stringified before encryption.
2. Read `localStorage.getItem('wa_token')`. If a value is present,
   encrypt it by calling `bodyEncryption(JSON.stringify(storedToken), false)`
   (the `false` flag means the value is already a string — do not
   double-stringify it). Set the result as `request.headers['token']`.

Return `request`.

---

## Response Interceptor — Success Path

Applied via `axiosClient.interceptors.response.use` fulfilled handler.

Responsibilities:
1. Call `bodyDecryption(response.data)` to get the decrypted string.
2. If decryption returns a falsy value, return `response.data` as-is
   without crashing.
3. Call `JSON.parse()` on the decrypted string to get the response object.
4. Check `parseInt(respData.code)`:
   - If `-1` → call `logOutRedirectCall()` and return `respData`.
     The -1 code means the session has expired or the token is invalid.
   - If `0` → call the internal `showMessage(respData.data.message)`.
     The 0 code means the request failed with a user-facing message.
5. Return `respData` for all other codes.
6. Wrap the entire handler body in a try/catch. On any error — return
   `response.data ?? response` without rethrowing. The UI must never
   crash because of a decryption or parsing error.

---

## Response Interceptor — Error Path

Applied via `axiosClient.interceptors.response.use` rejected handler.

Responsibilities:
1. Log the error to console for debugging.
2. Extract `error.response` as `res` (default to empty object if absent).
3. If `error.code === 'ERR_NETWORK'` → call `logOutRedirectCall()` and
   call `showErrorMessage(\`${error.code}: ${error.message}\`)`.
4. If `res.status` is 401 → call `logOutRedirectCall()`.
5. Return `Promise.reject(error)`.

---

## Internal Helper Functions

These are not exported. They are only used inside this file.

### showMessage(msg)
A minimal internal logging function. Calls `console.log(msg)`.
Used when the backend returns response code 0 with a user message.
The developer replaces this with a proper toast/notification call as
the project matures.

### bodyEncryption(request, isStringify)
Encrypts a value for transmission.

Parameters:
- `request` — the value to encrypt. Can be any type.
- `isStringify` — boolean. If true, call `JSON.stringify(request ?? {})`
  first. If false, use `request ?? ''` as the string directly.

Flow:
1. Build the payload string based on `isStringify`.
2. Call `CryptoJS.AES.encrypt(payload, key, { iv })`.
3. Return `.toString()` on the result — the Base64 cipher string.
4. Wrap in try/catch. On any error return empty string `''`.

### bodyDecryption(request)
Decrypts a cipher string received from the backend.

Parameters:
- `request` — the encrypted response string. May be null.

Flow:
1. If `request` is null or undefined, return empty string `''`.
2. Call `CryptoJS.AES.decrypt(request.toString(), key, { iv })`.
3. Return `.toString(CryptoJS.enc.Utf8)` on the result.
4. Wrap in try/catch. On any error return empty string `''`.

---

## Export

Export the Axios instance as a named export:
`export { axiosClient }`

Do not use default export. `apiHandler.js` imports it as:
`import { axiosClient } from "./apiClient"`

---

## What This File Does NOT Do

- Does not define any API routes or endpoint paths — those are in
  `apiHandler.js`
- Does not handle session storage directly beyond reading `wa_token`
  from localStorage — session management belongs in the pages layer
- Does not import React — this is a plain JavaScript module
- Does not apply any retry logic — failed requests propagate to the caller