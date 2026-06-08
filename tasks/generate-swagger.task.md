---
type: task
name: generate-swagger
agent: nodejs-agent
---

# File: document/v1/swagger_doc.json

## Purpose
OpenAPI 3.0 specification file for the service. Documents all API
endpoints, request/response schemas, authentication requirements, and
error responses. Generated as an empty skeleton during
`@initialize-project` and updated every time `@create-api` adds a new
route. This file is the single source of API documentation — developers
and frontend teams reference it to understand what the API expects and
returns.

---

## Language Branch

TypeScript services generate the same `swagger_doc.json` file as JavaScript services.
The swagger document is always JSON — no TypeScript syntax is involved.
No branching needed for this task — generate identically for both languages.

---

## Generation Modes

This task is called in two different situations. The agent reads the
call context to determine which mode applies:

### Mode 1 — Skeleton (called from @initialize-project)
Generates the base swagger_doc.json with service metadata, security
scheme definitions, and no paths. Called once.

### Mode 2 — Update (called from @create-api)
Reads the existing swagger_doc.json, adds the new endpoint path entry,
and writes the file back. Called every time a new route is created.

---

## Mode 1 — Skeleton Structure

Generate a valid OpenAPI 3.0 JSON file with this exact top-level
structure:

### openapi
Value: `"3.0.0"` — always this version string.

### info
Object with these keys:
- `title` — from `process.env.PROJECT_NAME` / `context.current_init.service_name`
- `description` — from `context.current_init.description`
- `version` — `"1.0.0"`
- `contact` — object with:
  - `name` — from `context.current_init.author`

### servers
Array with one entry:
- `url` — constructed as `http://localhost:<port>/api/v1` where port
  comes from `context.current_init.port`
- `description` — `"Local development server"`

### components

#### securitySchemes
Define two security schemes:

**ApiKeyAuth**:
```json
{
  "type": "apiKey",
  "in": "header",
  "name": "api-key",
  "description": "AES encrypted API key. Encrypt the raw API_KEY value before sending."
}
```

**TokenAuth**:
```json
{
  "type": "apiKey",
  "in": "header",
  "name": "token",
  "description": "AES encrypted JWT token. Encrypt the JWT before sending."
}
```

Note: Both use `apiKey` type because the headers are custom (`api-key`
and `token`) not the standard `Authorization: Bearer` pattern. OpenAPI
does not have a built-in type for custom encrypted headers — apiKey is
the closest match.

#### schemas
Define three reusable response schemas:

**SuccessResponse**:
```json
{
  "type": "object",
  "properties": {
    "code": { "type": "string", "example": "1" },
    "message": { "type": "string", "example": "Success!" },
    "data": { "type": "object" }
  }
}
```

**ErrorResponse**:
```json
{
  "type": "object",
  "properties": {
    "code": { "type": "string", "example": "0" },
    "message": { "type": "string", "example": "Something went wrong" }
  }
}
```

**UnauthorizedResponse**:
```json
{
  "type": "object",
  "properties": {
    "code": { "type": "string", "example": "-1" },
    "message": { "type": "string", "example": "Invalid token provided" }
  }
}
```

Note on `encrypted_transport`: If `encrypted_transport == true`, add
a note in the `info.description` field stating:
`"All request bodies must be AES-256-CBC encrypted. All response data
is AES-256-CBC encrypted. Use the enc_dec tool to test payloads."`

#### paths
Empty object `{}`. Populated by Mode 2 calls.

---

## Mode 2 — Adding a New Path Entry

Called from `@create-api` after the user confirms the new route.
The agent reads `context.current_api` for all values.

### Steps
1. Read the existing `document/v1/swagger_doc.json` file.
2. Find or create the path key in `paths` using
   `context.current_api.route_path` as the key.
   Example: `"/products"` or `"/products/{id}"`
   Note: path parameters use `{param}` format in OpenAPI, not `:param`
   Express format. Convert `:id` → `{id}`, `:orderId` → `{orderId}`.
3. Under the path key, add the HTTP method key in lowercase:
   `context.current_api.method.toLowerCase()`
4. Build the operation object as described below.
5. Write the updated file back to disk.

## Append Safety Rules for Mode 2

NEVER rewrite swagger_doc.json. The file grows with every @create-api
call. A full rewrite risks losing manually added documentation,
custom schema definitions, or endpoint notes that developers added
outside the agent.

The only permitted operation in Mode 2 is:
1. Read the file into memory as a parsed JSON object
2. Check if the path key already exists in `paths`
   - If it exists → do not overwrite it. Log:
     "Path [method] [path] already exists in swagger_doc.json.
     Skipping to avoid overwriting existing documentation."
   - If it does not exist → add the new path key and operation object
3. Write the updated JSON object back to the file with 2-space
   indentation (preserving formatting consistency)
4. Never sort or reformat existing keys — preserve their order

The only change to the file is the addition of one new key in the
`paths` object. Everything else remains byte-for-byte identical.

### Operation Object Structure

**summary**:
From `context.current_api.description`.

**tags**:
Array with one entry: `context.current_api.module_name`.
Tags group endpoints by module in the Swagger UI.

**security**:
Determined by `context.current_api.requires_auth`:
- `"full"` → `[{ "ApiKeyAuth": [] }, { "TokenAuth": [] }]`
- `"api_key_only"` → `[{ "ApiKeyAuth": [] }]`
- `"none"` → `[]` (empty array — no security on this endpoint)

**parameters** (for GET and DELETE routes):
If the route path contains `{param}` variables — add a parameters
array. For each path parameter:
```json
{
  "name": "",
  "in": "path",
  "required": true,
  "schema": { "type": "integer" }
}
```
For query parameters — agent reads `context.current_api.primary_table`
columns from `context.db.schema` to suggest relevant query params.
Common ones: `page`, `limit`, `search`. Add as `"in": "query"`,
`"required": false`.

**requestBody** (for POST, PUT, PATCH routes only):
```json
{
  "required": true,
  "content": {
    "application/json": {
      "schema": {
        "type": "object",
        "properties": {}
      }
    }
  }
}
```
Agent reads `context.current_api.primary_table` columns from
`context.db.schema` to populate the `properties` object with the
relevant columns for this operation. Exclude system columns: `id`,
`created_at`, `is_deleted`, `status`. Include columns appropriate
for the HTTP method (e.g. POST includes all required fields, PUT/PATCH
includes updatable fields only).

If `encrypted_transport == true` — change the schema to:
```json
{
  "type": "string",
  "description": "AES-256-CBC encrypted JSON payload"
}
```
Because the body is a cipher string, not a JSON object.

**responses**:
Always include these three response codes:

`"200"`:
```json
{
  "description": "Successful operation",
  "content": {
    "application/json": {
      "schema": { "$ref": "#/components/schemas/SuccessResponse" }
    }
  }
}
```

`"401"`:
```json
{
  "description": "Unauthorized",
  "content": {
    "application/json": {
      "schema": { "$ref": "#/components/schemas/UnauthorizedResponse" }
    }
  }
}
```

`"200"` for validation failure (separate from success — same HTTP code
but different application code):
Add a note in the `"200"` response description:
`"Returns code 1 on success, code 0 on validation/business failure"`

---

## File Location

Always: `<service_name>/document/v1/swagger_doc.json`

The `document/v1/` folder is created during `@initialize-project`.
The file is created in Mode 1 and updated in Mode 2.

---

## Export

This is a JSON file. No module.exports. Read and written by the agent
using file system operations.

---

## What This File Does NOT Do

- Does not serve the Swagger UI — that requires a separate route
  using `swagger-ui-express`. Adding a Swagger UI route is out of
  scope for scaffolding — developer adds it manually when needed.
- Does not validate requests at runtime — it is documentation only
- Does not auto-generate from code — the agent writes it from context
- Does not include deprecated endpoints — only active routes