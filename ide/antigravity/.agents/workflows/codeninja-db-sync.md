This workflow runs when user invokes /codeninja:db:sync

---
type: workflow
name: db-sync
command: "@db:sync"
description: >
  Scan all migration files in the database folder and rebuild context.db.schema
  from actual file contents. Safe to run at any time. Never destructive —
  only adds or updates, never removes existing context entries.
---

# Workflow: @db:sync

## Goal
Make context.db.schema an accurate reflection of what is actually on disk.
Parse every migration file in order and reconstruct the full schema state.

---

## Step-by-Step Execution

### Phase 1 — Locate Files
1. Read `context.db.type` to find the correct folder:
   `<repo_root>/database/<db_type>/migrations/`
   The database folder is always at repository root, never inside
   a service folder.
2. List all `.sql` files in that folder
3. Sort them in numeric order by filename prefix (1, 2, 3... 111)
4. Separate into categories:
   - setup files: `*-setup-tbl-*.sql`
   - alter files: `*-alter-tbl-*.sql`
   - drop files: `*-drop-tbl-*.sql`
   - index file: `111-setup-database-indexes.sql`

---

### Phase 2 — Parse Each File
For each setup file (in order):
- Extract table name from CREATE TABLE statement
- Extract all column names and types
- Extract CHECK constraints (enum values)
- Extract COMMENT ON COLUMN lines (enum descriptions)
- Extract per-file CREATE INDEX lines
- Note if table has `status`, `is_deleted`, `created_at`

For each alter file (in order after its setup file):
- Parse ADD COLUMN → add to that table's columns
- Parse RENAME COLUMN → update column name, record in change_log
- Parse DROP COLUMN → remove from columns
- Parse ADD CONSTRAINT → update column's constraint info

For each drop file:
- Mark that table as dropped in the scan result

For the index file:
- Parse all CREATE INDEX statements
- Associate each index with its table

---

### Phase 3 — Rebuild Context
For each discovered table (not dropped):
- Compare with existing `context.db.schema.tables[<table>]`
- Add any tables not already in context
- Add any columns not already tracked
- Add any indexes not already tracked
- For renames found in ALTER files → append to change_log if not already there

For dropped tables:
- If still in `context.db.schema.tables` → move to change_log snapshot
- Remove from active tables list

---

### Phase 4 — Rebuild create-schema.sql
- Re-read all file names in correct numeric order
- Rewrite `create-schema.sql` to match actual files on disk
- Report any \i entries that are in create-schema.sql but missing from disk (stale)
- Report any files on disk not in create-schema.sql (missing)

---

### Phase 5 — Write and Report

> **Multi-agent:** Delegate to `database-architect` via Task invocation for parallel execution.
> Read `.codeninja/tasks/` before generating any schema updates.

1. Run task: `write-context` with all schema deltas
2. Display sync report:
```
@db:sync complete
─────────────────────────────────────────
Migration files scanned : [n]
Tables discovered       : [n] ([x] new)
Columns synced          : [n] ([x] new)
Indexes synced          : [n] ([x] new)
Renames detected        : [n]
Dropped tables          : [n]
create-schema.sql       : updated
Context gaps filled     : [n]
─────────────────────────────────────────
```
3. If any conflicts found (e.g. column exists in context with different type than file):
   - List each conflict
   - Ask user which to keep (file or context) — one at a time
