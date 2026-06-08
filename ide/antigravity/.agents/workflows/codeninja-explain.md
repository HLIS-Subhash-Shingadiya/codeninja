This workflow runs when user invokes /codeninja:explain

---
type: workflow
name: explain
description: >
  Explain any file, function, pattern, or architectural concept in this project
  using full project context. Useful for onboarding, code review, and exam prep.
---

# Workflow: @explain / /codeninja:explain

## Goal
Give a clear, context-aware explanation of any part of the codebase.
Reference real file names, table names, service names — never placeholders.

## Rules
- Always read the actual file before explaining it
- Use `context.db.schema` to reference real table/column names
- Use `context.services` to reference real service names and ports
- Explain the "why" not just the "what"

---

## Step-by-Step Execution

### Step 1 — Identify Target
If not specified, ask: "What would you like me to explain?
(e.g., a file path, a function name, a pattern like 'the auth middleware', or a concept like 'why we use DENSE_RANK')"

### Step 2 — Load Context
1. Call MCP tool `context_read`
2. Call MCP tool `fs_read` on the target file (if a file was specified)
3. Read 1 related file to understand how the target fits in the system

### Step 3 — Explain

Structure the explanation as:

**What it is** (1–2 sentences — plain English)
> This is the route handler for the leaderboard endpoint. It validates the
> incoming request, calls the model to fetch ranked scores, and returns them
> in the project's standard response format.

**How it works** (step-by-step walkthrough of the key logic)
> 1. The `apiKeyMiddleware` checks the `api-key` header against the env value
> 2. `validatorjs` ensures `weekId` is present and a non-empty string
> 3. `LeaderboardModel.getTopScores(weekId)` runs the DENSE_RANK query
> 4. The result is wrapped in `{ status: 1, message: lang.success, data: rows }`

**Why this way** (the architectural decision)
> We use DENSE_RANK instead of RANK because tied scores should get the same
> position without gaps — position 3 should follow position 2, even with ties.

**Where it connects** (related files/functions)
> - Model: `modules/v1/Leaderboard/leaderboard_model.js`
> - Language strings: `languages/en.js` → `leaderboard_success`
> - Route registration: `modules/v1/route_manager.js` line ~45

### Step 4 — Offer Follow-up
End with: "Want me to explain any part in more detail, or show how to modify it?"
