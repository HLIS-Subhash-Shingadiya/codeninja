---
type: task
name: show-init-summary
---

## Purpose
Display all collected initialization values, run a pre-generation
validation pass, show the generation plan, then ask for confirmation.
This is the last checkpoint before any file is created.

---

## Step 1 — Run Pre-generation Validation

Before displaying anything, run all validation checks silently.
Collect all issues into a list. Categorize each as BLOCKER or WARNING.

### Validation Checks

The checks that apply depend on `context.current_init.project_type`.

#### BLOCKER — Service name conflict (all project types)
Check: `context.current_init.service_name` exists as a key in
`context.services`.
If yes → BLOCKER:
"Service name '[name]' already exists. You must choose a different name."

#### BLOCKER — Port conflict (all project types)
Check: `context.current_init.port` matches any port value in
`context.services`.
If yes → BLOCKER:
"Port [port] is already used by service '[service_name]'.
You must choose a different port."

#### BLOCKER — Encryption key length (nodejs only — skip for reactjs)
Check: `context.current_init.encryption_key` is exactly 32 characters.
If not → BLOCKER:
"Encryption key is [n] characters. AES-256 requires exactly 32."

#### BLOCKER — Encryption IV length (nodejs only — skip for reactjs)
Check: `context.current_init.encryption_iv` is exactly 16 characters.
If not → BLOCKER:
"Encryption IV is [n] characters. AES-256-CBC requires exactly 16."

#### BLOCKER — Encryption key contains spaces (nodejs only — skip for reactjs)
Check: `context.current_init.encryption_key` has no whitespace.
If spaces found → BLOCKER:
"Encryption key contains spaces. This will break AES-256 encryption."

#### BLOCKER — Required fields missing
For nodejs: check service_name, description, encryption_key,
encryption_iv, api_key are all non-empty.
For reactjs: check service_name, description, linked_service are
all non-empty. Do NOT check encryption_key/iv/api_key — these are
inherited and their presence is guaranteed by ask-linked-service.
For database-only: check only service_name and description.
For each missing field → BLOCKER:
"Required value '[field_name]' is missing. Cannot generate."

#### BLOCKER — No linked service (reactjs only)
Check: `context.current_init.linked_service` exists and is non-empty.
Check: the linked service exists in `context.services` as a nodejs type.
If missing or not found → BLOCKER:
"No linked backend service set. Run ask-linked-service to select one."

#### WARNING — DB name matches existing context.db.name (nodejs only)
Check: `context.current_init.project_type == "nodejs"` AND
`context.db.name` already exists in context AND
the value matches what was just collected.
This is not an error — it means this service will share the existing
database. Show:
"Note: This service will connect to existing database '[db_name]'."

#### WARNING — Port is below 1024 (all project types)
Check: `context.current_init.port` is less than 1024.
If yes → WARNING:
"Port [port] is below 1024 (reserved range). Consider using 1024
or higher."

#### WARNING — Service name contains uppercase (all project types)
Check: `context.current_init.service_name` has no uppercase letters.
If found → WARNING:
"Service name '[name]' contains uppercase. Convention is lowercase only."

#### WARNING — Author is empty (fast mode, nodejs only)
Check: `context.current_init.init_mode == "fast"` AND
`context.current_init.project_type == "nodejs"` AND
`context.current_init.author` is empty string.
Show:
"Author is blank. You can update package.json manually after generation."

---

## Step 2 — If BLOCKERs exist, show them before the summary

If any BLOCKER was found:

Display this before the summary box:
```
┌──────────────────────────────────────────────┐
│          ⛔ CANNOT GENERATE — FIX REQUIRED   │
├──────────────────────────────────────────────┤
│ [BLOCKER 1 message]                          │
│ [BLOCKER 2 message if any]                   │
└──────────────────────────────────────────────┘
```

Then ask:
"Which value would you like to fix?"

List only the fields with BLOCKERs as options.
Re-run the specific ask-* task for the selected field.
Return to show-init-summary after the fix.

Do NOT show the full summary box or the confirm question until all
BLOCKERs are resolved. There is nothing to confirm if the config
is invalid.

---

## Step 3 — Display the Full Summary

Once no BLOCKERs remain, display the summary box.

The format depends on `context.current_init.project_type`:

### If project_type == "nodejs" or "database-only":
```
┌──────────────────────────────────────────────┐
│           INITIALIZATION SUMMARY             │
├──────────────────────────────────────────────┤
│ Setup mode     : [Fast / Manual]             │
│ Project type   : [project_type]              │
│ Service name   : [service_name]              │
│ Port           : [port]              [* if auto] │
│ Description    : [description]               │
├──────────────────────────────────────────────┤
│ DATABASE                                     │
│ Type           : [db.type]                   │
│ Name           : [db.name]                   │
│ Host           : [db.host]:[db.port]         │
│ User           : [db.user]                   │
├──────────────────────────────────────────────┤
│ PACKAGE                                      │
│ Name           : [package_name]      [* if auto] │
│ Author         : [author]                    │
├──────────────────────────────────────────────┤
│ RUNTIME CONFIG                               │
│ API Key        : [first 8 chars]...  [* if auto] │
│ Encryption Key : [first 8 chars]...  [* if auto] │
│ Encryption IV  : [first 8 chars]...  [* if auto] │
│ Redis          : [redis_host]:[redis_port]   │
│ Client type    : [client_type]               │
│ Enc. transport : [Yes / No]                  │
│ Languages      : [en, ar, ...]               │
└──────────────────────────────────────────────┘
```

### If project_type == "reactjs":
```
┌──────────────────────────────────────────────┐
│           INITIALIZATION SUMMARY             │
├──────────────────────────────────────────────┤
│ Setup mode     : [Fast / Manual]             │
│ Project type   : ReactJS Frontend            │
│ Service name   : [service_name]              │
│ Port           : [port]              [* if auto] │
│ Description    : [description]               │
├──────────────────────────────────────────────┤
│ BACKEND LINK                                 │
│ Linked service : [linked_service]            │
│ API Base URL   : http://localhost:[port]/api/v1/ │
├──────────────────────────────────────────────┤
│ INHERITED CONFIG (from [linked_service])     │
│ API Key        : [first 8 chars]...  [inherited] │
│ Encryption Key : [first 8 chars]...  [inherited] │
│ Encryption IV  : [first 8 chars]...  [inherited] │
└──────────────────────────────────────────────┘
```

Note: For reactjs, the inherited config values cannot be changed here.
They are owned by the linked backend service. To change them, update
the backend service and re-run @initialize-project for this frontend.

Note: Never display full API key or encryption values — show only
first 8 characters followed by ...

If init_mode == "fast" AND project_type == "nodejs": Show this note below the box:
"⚡ Values marked * were auto-generated and are production-safe.
Encryption IV is derived from the first 16 characters of your
Encryption Key. Select 'change a value' to override any of them."

If project_type == "reactjs": Show this note below the box:
"🔗 Config marked [inherited] is owned by the linked backend service
and cannot be changed here."

---

## Step 4 — Show Warnings (if any)

If any WARNINGs exist, show them below the summary box:
```
⚠ Warnings (non-blocking):
  - [WARNING 1 message]
  - [WARNING 2 message if any]
```

Warnings do not block confirmation. They are informational only.

---

## Step 5 — Show Generation Plan

Show the wave structure below the warnings.

### If project_type == "nodejs":
```
Generation plan (5 waves):
  Wave 1 — Foundation     : package.json, .env, .gitignore, README,
                             constants, template, logging, encryption,
                             language files, enc_dec, directories
  Wave 2 — Infrastructure : database, ioRedis, response
  Wave 3 — Service layer  : common, validator, notification, rateLimiter
  Wave 4 — Middleware     : headerValidator, route, model, swagger
  Wave 5 — Orchestration  : route_manager, app
  Total: 26 files across 5 waves
```

### If project_type == "reactjs":
```
Generation plan (3 waves):
  Wave 1 — Foundation : package.json, .env, .gitignore, README,
                         public/index.html, style.css, .htaccess files
  Wave 2 — API Layer  : src/api/apiClient.js, src/api/apiHandler.js
  Wave 3 — App Shell  : src/App.jsx, src/index.jsx,
                         src/pages/Welcome/, src/components/
  Total: 13 files across 3 waves
```

---

## Step 6 — Ask for Confirmation

Ask exactly this question:

"Confirm and generate all files? (yes / no / change a value)"

- If yes → proceed to scaffold phase immediately
- If no → abort. Inform: "Nothing was created. Run @initialize-project
  to start again."
- If change → ask: "Which value would you like to change?"
  List all configurable fields with their current values.
  Re-run the specific ask-* task for the selected field.
  Return to Step 1 (re-run validation) → then back to Step 3.
  Note: always re-run validation after any change — a fix to one
  field could introduce a new conflict (e.g. changing port to a
  value that is also taken).