This command runs when user types /codeninja:optimize

---
type: workflow
name: optimize
description: >
  Analyse and improve performance of a route, query, or service using real
  project context — actual table sizes, existing indexes, query patterns, and
  middleware overhead. Produces ranked recommendations with concrete code.
---

# Workflow: @optimize / /codeninja:optimize

## Goal
Find real performance bottlenecks using actual project data. Every
recommendation includes a concrete fix and an estimated impact.
No generic advice — only changes grounded in this codebase.

## Rules
- Check context.db.schema for existing indexes before recommending new ones
- Reference real table names and column names from context
- Estimate impact where possible (e.g., "seq scan → index scan on 2M rows")
- Rank by impact: HIGH → MED → LOW

---

## Step-by-Step Execution

### Step 1 — Identify Target
If not specified, ask:
"What would you like to optimise?
(a) A slow API endpoint — paste the route path
(b) A heavy SQL query — paste the query or file path
(c) Overall service startup / memory usage
(d) Something else — describe it"

### Step 2 — Load Context
1. Call `context_read` — load `context.db.schema`, `context.services`
2. Call `fs_read` on the relevant files (route.js, _model.js)
3. For DB queries: list existing indexes from `context.db.schema.<table>.indexes`

### Step 3A — Database Query Analysis

For each query in the target:

**Check 1 — Missing Indexes**
Compare WHERE / JOIN / ORDER BY columns against existing indexes.
```
Table: tbl_scores
Query: WHERE week_id = $1 ORDER BY score DESC
Indexes on tbl_scores: [id, user_id]   ← week_id NOT indexed
Fix: CREATE INDEX CONCURRENTLY idx_scores_week_id_score
       ON tbl_scores(week_id, score DESC);
Impact: HIGH — seq scan on every leaderboard call → index scan
```

**Check 2 — SELECT * Anti-Pattern**
```
Before: SELECT * FROM tbl_users WHERE user_id = $1
After:  SELECT id, user_id, display_name, status FROM tbl_users WHERE user_id = $1
Why: Eliminates unused column transfer; avoids fetching large text/jsonb columns
```

**Check 3 — N+1 Query Pattern**
Flag any loop that calls a DB function per iteration.
Suggest: single query with IN clause or JOIN.

**Check 4 — Window Function Choice**
```
RANK()        → gaps after ties (positions: 1, 2, 2, 4)  ← usually wrong for leaderboards
DENSE_RANK()  → no gaps (positions: 1, 2, 2, 3)          ← correct for leaderboards
ROW_NUMBER()  → unique position per row (1, 2, 3, 4)      ← correct for pagination
```

**Check 5 — Duplicate Row Prevention**
```
-- Symptom: same user appears multiple times in results
-- Fix: dedup using MIN(id) GROUP BY user_id before joining
SELECT MIN(id) as id, user_id FROM tbl_users GROUP BY user_id
```

**Check 6 — Functional Index Trap**
```
-- BAD: DATE(created_at) = '2026-04-13' prevents index use
-- GOOD: created_at >= '2026-04-13' AND created_at < '2026-04-14'
```

**Check 7 — work_mem for Sort Operations**
If EXPLAIN shows "Sort Method: external merge  Disk:", recommend:
```sql
SET work_mem = '64MB';  -- session-level, before the heavy query
```

### Step 3B — API Route Analysis

Check middleware chain for overhead:
- Is heavy middleware applied to lightweight routes?
- Any synchronous blocking in the request path?
- Repeated DB lookups that could be cached in Redis?

Check response size:
- Is pagination applied to list endpoints?
- Any large JSON blobs being serialized unnecessarily?

### Step 4 — Output Recommendations

> **Claude Code sub-agent:** No spawning — analysis only.
> The spawned agent reads `.codeninja/tasks/generate-*.task.md` for generation standards.

```
[HIGH | MED | LOW] — Impact label

Target: describe what's being optimised
Root cause: why it's slow right now
Fix:
  [exact SQL or code change]
Estimated gain: concrete estimate
Side effects: anything the developer should know
```

List all recommendations, highest impact first.

### Step 5 — Offer to Apply
"I've found [N] optimisations. Want me to apply them?
I'll implement each one and show you the change before writing."

For index changes: generate `NNN_add_index_<name>.sql` migration file.
For code changes: edit the relevant model or route file surgically.
Always call `context_write` after applying index additions to update schema.
