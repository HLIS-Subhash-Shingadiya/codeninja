---
type: task
name: generate-react-api-handler
agent: reactjs-agent
---

# File: src/api/apiHandler.js

## Purpose
Registry of all API call functions for this frontend service. Every
function maps to one backend route. This is the only file in the frontend
that knows API endpoint paths. All functions return Axios promises —
no try/catch, no response shaping, no decryption here. All of that is
handled upstream in `apiClient.js`.

---

## Dependencies to Import

- `{ axiosClient }` from `"./apiClient"` — the shared Axios instance

No other imports at scaffold time. If session saving is needed in a
specific handler (e.g. after login), import `saveWebSession` from the
pages common layer — but only add that import when generating a login
handler specifically.

---

## Function Generation Rules

### At scaffold time (initialize-project)
Read `context.api_routes` filtered by `context.current_init.linked_service`.
For each registered route, generate one exported async function.

If no routes exist yet in context (fresh backend), generate only a
scaffold comment block noting that functions will be added as routes
are created via `@create-api`.

### When a new route is added via @create-api
Append one new exported function to this file. Never rewrite the whole
file — surgical append only.

---

## Function Signature Patterns

### Simple endpoint (no session, no device info)
The function accepts a single `data` parameter and passes it straight
to the endpoint. This pattern is used for most standard API calls like
listing, detail, update, delete operations.

### Auth / Login endpoint
The function destructures specific fields from its parameter
(e.g. `{ email, password }`) and builds an explicit payload object.
This is because the login payload requires additional fields that the
UI layer does not provide — for example, device information collected
from a utility function `collectDeviceInfo()` imported from the pages
layer. After a successful login (response code === 1), the handler
calls `saveWebSession(res.data)` to persist the session token before
returning the response.

### Session-aware endpoints
For endpoints that require the user to be logged in, no special handling
is needed in the handler — the session token is injected automatically
by the request interceptor in `apiClient.js`. The handler function
looks identical to a simple endpoint.

---

## At Scaffold Time — Starter Function Set

Generate starter functions for any routes already registered in
`context.api_routes` for the linked service.

If the linked service has no routes yet, generate this file with just
the import line and a single comment:

```
// API handler functions will be added here as routes are created.
// Use @create-api to scaffold a new route, then run @sync to update
// this file.
```

---

## Export Style

Each function is a named export using the `export async function` syntax.
No default export. No barrel index. The calling component imports exactly
what it needs:

`import { webLogin, getHomeStats } from "../../api/apiHandler"`

---

## What This File Does NOT Do

- Does not import crypto-js or do any encryption/decryption
- Does not read localStorage or manage tokens — that is apiClient.js
- Does not handle errors — errors propagate to the calling component
- Does not contain any JSX or React imports
- Does not define any utility functions — only API call wrappers