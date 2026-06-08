This workflow runs when user invokes /codeninja:review

---
type: workflow
name: review
description: >
  Deep code review of any file or module — security, architecture, naming
  conventions, and alignment with project patterns. Outputs severity-ranked
  findings with exact fixes.
---

# Workflow: @review / /codeninja:review

## Goal
Produce a structured code review that finds real issues using actual project
context — not generic best practices. Every finding references the real file
and line, and every fix is concrete code, not advice.

## Rules
- Read the actual file before reviewing it
- Cross-reference `context.db.schema` for table/column accuracy
- Compare against 1–2 existing modules to check pattern consistency
- Never flag something as an issue if it's the established pattern in this project

---

## Step-by-Step Execution

### Step 1 — Identify Target
If not specified, ask: "Which file or module would you like me to review?"

### Step 2 — Load Context
1. Call `context_read`
2. Call `fs_read` on the target file
3. Read 1–2 similar modules from `context.services[<service>].modules` for comparison

### Step 3 — Run Review Checklist

#### Security (flag as CRITICAL if failing)
- [ ] All POST/PUT/PATCH routes have validatorjs input validation
- [ ] API key middleware applied before any route logic
- [ ] JWT auth middleware present on protected routes
- [ ] No hardcoded secrets, keys, or passwords
- [ ] Parameterized queries only — no string concatenation in SQL
- [ ] Error responses don't leak stack traces or internal details

#### Architecture (flag as WARNING if failing)
- [ ] 2-layer rule: no SQL in route.js, no res.json() in model.js
- [ ] route_manager.js registration matches route file
- [ ] swagger_doc.json has entry for this endpoint
- [ ] All user-facing strings in languages/en.js — none hardcoded in route.js

#### Code Quality (flag as SUGGESTION if failing)
- [ ] JSDoc on every exported function
- [ ] No unused variables or dead imports
- [ ] No console.log — project logger used instead
- [ ] Async functions have try/catch blocks
- [ ] SELECT * not used — explicit column list

#### Database (flag as WARNING if failing)
- [ ] Column names match context.db.schema exactly (snake_case)
- [ ] Foreign key columns indexed
- [ ] Transactions used where multiple writes occur together
- [ ] LIMIT clause on any query that could return unbounded rows

### Step 4 — Output Findings

For each issue:
```
[CRITICAL|WARNING|SUGGESTION]
File:   path/to/file.js  (~line N)
Issue:  clear one-line description
Before: the current code
After:  the corrected code
Why:    one sentence explanation
```

End with summary line:
```
Review complete: X critical · Y warnings · Z suggestions
```

### Step 5 — Offer Auto-Fix
"Would you like me to apply any of these fixes? I'll confirm each change before writing."

For SUGGESTION-level items: offer to apply all at once.
For WARNING/CRITICAL items: apply one at a time, confirm each.
