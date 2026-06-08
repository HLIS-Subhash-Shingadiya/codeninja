This command runs when user types /codeninja:debug

---
type: workflow
name: debug
description: >
  Diagnose and fix bugs using full project context — DB schema, middleware
  chain, service config, and established patterns. Traces the exact failure
  path and produces a concrete fix.
---

# Workflow: @debug / /codeninja:debug

## Goal
Find the root cause of a bug and produce a concrete fix using actual project
context. Never guess — trace the real code path.

## Rules
- Trace the full request path before concluding anything
- Cross-reference context.db.schema before assuming a DB mismatch
- Check middleware chain order before assuming an auth issue
- One question at a time when gathering information

---

## Step-by-Step Execution

### Step 1 — Gather Error Information
Ask (one at a time if not already provided):
1. "Paste the full error message and stack trace."
2. "Which endpoint or operation triggered it? (e.g., POST /v1/scores/submit)"
3. "What did you expect to happen vs what actually happened?"
4. "What changed recently before this error appeared?"

### Step 2 — Load Context
1. Call `context_read` — load services, DB schema, project config
2. Call `fs_read` on the relevant route.js
3. Call `fs_read` on the relevant _model.js
4. Call `fs_exists` on the migration file for any table mentioned in the error

### Step 3 — Trace the Failure Path

Walk the request lifecycle in order:
```
Request received
  → Language middleware (extracts Accept-Language)
  → API key middleware (validates api-key header)
  → Auth middleware (validates JWT, if protected)
  → Validation (validatorjs schema)
  → Route handler (calls model)
  → Model function (executes query)
  → Database (pg pool)
  → Response formatter
```

Mark the exact step where the error occurs.

### Step 4 — Check Common Root Causes

| Symptom | Check |
|---|---|
| `column does not exist` | context.db.schema vs actual column names in model.js |
| `undefined is not a function` | wrong import path or missing export in model |
| `Cannot read property of undefined` | missing null check after DB query returns 0 rows |
| `401 Unauthorized` | middleware order — apiKey middleware applied? header name correct? |
| `500 Internal Server Error` | missing try/catch around async DB call |
| `Wrong number of rows` | missing dedup query, RANK vs DENSE_RANK, missing WHERE clause |
| `Migration not applied` | table exists in code but not in DB — run migration |
| Stale context data | context.db.schema out of date — suggest /codeninja:db:sync |

### Step 5 — Produce Fix

> **Claude Code sub-agent:** No spawning — analysis only.
> The spawned agent reads `.codeninja/tasks/generate-*.task.md` for generation standards.

```
Root cause: [one sentence — be precise]

Fix:
File: path/to/file.js

Before:
[the buggy code]

After:
[the corrected code]

Why this fixes it: [one sentence]
```

If multiple files need changes, show each one in order.

### Step 6 — Verify Plan
"Before I apply this fix, confirm: does this match what you're seeing?
Once confirmed, I'll make the changes."

### Step 7 — Prevent Recurrence
After fixing: suggest one guard that prevents this class of bug in the future.
(e.g., a missing index, an added null check helper, a context convention)
