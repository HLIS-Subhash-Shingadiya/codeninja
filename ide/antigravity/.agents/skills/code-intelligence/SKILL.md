---
skill: code-intelligence
scope: analysis-commands
loaded-for:
  - /codeninja:explain
  - /codeninja:review
  - /codeninja:debug
  - /codeninja:optimize
  - /codeninja:audit
description: >
  Analysis and intelligence standards for explain, review, debug, optimize,
  and audit commands. Defines how to read code with full project context,
  how to report findings, and how to produce concrete fixes.
---

# Skill: Code Intelligence

Standards for all analysis commands. Every finding is grounded in actual
project files and real context values — never generic advice.

---

## Before Any Analysis

1. Call `context_read` — load full context (services, DB schema, project info)
2. Call `fs_read` on the target file(s)
3. Read 1–2 sibling files to understand the expected pattern in this project
4. Reference real table names, column names, and service names from context — never placeholders

---

## /codeninja:explain — Response Structure

```
What it is (1–2 sentences, plain English)
How it works (step-by-step key logic — not boilerplate)
Why this way (architectural reason specific to this project)
Where it connects (related files, functions, context entries)
```

Rules:
- Use real file names, real column names, real service names from context
- Explain the "why" — the decision behind the pattern, not just what it does
- Reference `context.project_info` to tie the explanation to the project's domain
- End with: "Want me to explain any part in more detail, or show how to modify it?"

---

## /codeninja:review — Checklist and Output Format

### Security (CRITICAL if failing)
- [ ] All POST/PUT/PATCH routes have validatorjs input validation
- [ ] API key middleware applied before any route logic
- [ ] JWT auth middleware on protected routes
- [ ] No hardcoded secrets, keys, or passwords in any file
- [ ] Parameterized queries only — no string concatenation in SQL
- [ ] Error responses don't leak stack traces or internal details
- [ ] Passwords HASHED using `utilities/hashing.js` (bcrypt/argon2)? Never AES-encrypted?
- [ ] No direct bcrypt/argon2 imports in route.js or model files?

### Architecture (WARNING if failing)
- [ ] 2-layer rule: no SQL in route.js, no res.json() in _model.js
- [ ] route_manager.js registration matches the route file
- [ ] swagger_doc.json has entry for this endpoint
- [ ] All user-facing strings in languages/en.js — none hardcoded in route.js

### Code Quality (SUGGESTION if failing)
- [ ] JSDoc on every exported function
- [ ] No unused variables or dead imports
- [ ] No console.log — project logger used
- [ ] Async functions have try/catch
- [ ] No SELECT * — explicit column list

### Database (WARNING if failing)
- [ ] Column names match context.db.schema exactly (snake_case)
- [ ] Foreign key columns indexed in context.db.schema
- [ ] Transactions used where multiple writes happen together
- [ ] LIMIT on any unbounded query

### Output format per finding:
```
[CRITICAL | WARNING | SUGGESTION]
File:   path/to/file.js  (~line N)
Issue:  one-line description
Before: current code
After:  corrected code
Why:    one sentence
```

End: `Review complete: X critical · Y warnings · Z suggestions`
Offer to apply each fix — confirm before writing.

---

## /codeninja:debug — Diagnosis Process

### Information to gather (one at a time if missing)
1. Full error message + stack trace
2. Which endpoint or operation triggered it
3. Expected vs actual behaviour
4. Recent changes before the error appeared

### Request lifecycle trace
```
Request received
  → Language middleware
  → API key middleware
  → Auth middleware (if protected)
  → Validation (validatorjs)
  → Route handler
  → Model function
  → Database (pg pool)
  → Response formatter
```
Mark the exact step where the failure occurs.

### Common root causes
| Symptom | Check |
|---------|-------|
| `column does not exist` | context.db.schema vs code column names |
| `undefined is not a function` | wrong import or missing export |
| `Cannot read property of undefined` | missing null check after 0-row query |
| `401 Unauthorized` | middleware order, header name spelling |
| `500 Internal Server Error` | missing try/catch on async DB call |
| Wrong row count | missing dedup, RANK vs DENSE_RANK, missing WHERE |
| Migration not applied | table in code but not in DB — run migration |
| Stale context | context.db.schema outdated — suggest /codeninja:db:sync |

### Fix output format:
```
Root cause: [one sentence — be precise]

File: path/to/file.js
Before: [buggy code]
After:  [corrected code]
Why:    [one sentence]
```

Confirm with user before applying. After fix: suggest one guard to prevent recurrence.

---

## /codeninja:optimize — Analysis Framework

### DB query analysis (check all)
1. **Missing indexes** — compare WHERE/JOIN/ORDER BY cols vs `context.db.schema.<table>.indexes`
2. **SELECT *** — suggest explicit column list
3. **N+1** — loop calling DB per iteration → suggest JOIN or IN clause
4. **No LIMIT** — unbounded queries must have pagination
5. **RANK() vs DENSE_RANK()** — flag RANK() on leaderboard queries (gaps after ties)
6. **DATE() in WHERE** — `DATE(col) = '...'` prevents index use → use range filter
7. **Duplicate rows** — missing dedup → `MIN(id) GROUP BY`
8. **Sort spilling to disk** — EXPLAIN shows "external merge Disk" → suggest `work_mem = '64MB'`

### API route analysis
- Repeated DB calls that could be Redis-cached
- Synchronous blocking in request path
- Large response payloads without pagination

### Output format per recommendation:
```
[HIGH | MED | LOW]
Target:  what is slow
Cause:   why it is slow
Fix:     exact SQL or code change
Gain:    concrete estimate (e.g. "seq scan → index scan, ~400x on 2M rows")
```

List highest impact first.
For index additions: generate `<N>-add-index-<desc>.sql` migration file via `migration_next_number`.
Always call `context_write` after applying index changes.

---

## /codeninja:audit — Full Service Audit

Runs the full review checklist above PLUS:
- Middleware chain order (use `analyze_middleware_order` MCP tool)
- Encryption library consistency (use `analyze_encryption_library` MCP tool)
- Language key completeness (use `analyze_language_keys` MCP tool)
- Dependency health (use `analyze_dependencies` MCP tool)
- .env completeness (use `analyze_env_file` MCP tool)
- context.db.schema alignment with actual code table/column references

Output: severity-ranked report grouped by category.
Offer to auto-fix SUGGESTION items. Fix WARNING/CRITICAL one at a time with confirmation.

---

## Debug Trace Path

Full request path to trace for any 4xx/5xx error:
1. Language extraction (`extractLanguage` in headerValidator)
2. API key validation (`validateApiKey` in headerValidator)
3. Auth token validation (if protected route)
4. Rate limiter check
5. Input validation (validatorjs rules in route.js)
6. Route handler → model function call
7. Model function → DB query (parameterized SQL or Prisma)
8. Response via `sendResponse` from utilities/response.js

Common root causes:
- 401 → check middleware order; check API key in .env matches header
- 400 → check validatorjs rules match actual request body shape
- 500 → check try/catch in route.js; check DB connection in config/database.js
- Column not found → check context.db.schema vs actual model query column names
