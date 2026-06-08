This workflow runs when user invokes /codeninja:db:create

---
type: workflow
name: db-create-table
command: "@db:create-table"
description: >
  Design and generate a new database table following all project conventions.
  Collects table purpose, name, columns one at a time, then generates the
  numbered SQL file, updates create-schema.sql, and records in context.
---

# Workflow: @db:create-table

## Goal
Generate a complete, convention-compliant SQL table file. Every generated
file must pass ALL rules defined in database-agent.md.

## Rules
- Ask ONE question at a time — never bundle column definitions
- Always enforce tbl_ prefix and snake_case naming
- Never create a table file without updating create-schema.sql
- Always record in context.db.schema after generation

---

## Step-by-Step Execution

### Phase 1 — Table Identity
1. Run task: `ask-table-purpose`
   - Stores: `context.current_db.table_purpose`
   - Used by agent to suggest column names and structure

2. Run task: `ask-table-name`
   - Enforce: lowercase, snake_case, must start with `tbl_`
   - Stores: `context.current_db.table_name`

3. Run task: `ask-table-file-number`
   - Agent reads existing files in `database/<db_type>/migrations/`
   - Suggests next available number
   - Stores: `context.current_db.file_number`

---

### Phase 2 — Standard Columns Decision
4. Run task: `ask-table-needs-status`
   - Ask: "Does this table need status and is_deleted columns?"
   - Agent guidance: suggest YES for user/entity tables, NO for event/log tables
   - Stores: `context.current_db.needs_status`

5. Run task: `ask-table-needs-soft-delete`
   - Ask: "Does this table support soft delete (is_deleted)?"
   - Auto-suggest: YES if needs_status is YES
   - Stores: `context.current_db.needs_soft_delete`

---

### Phase 3 — Column Collection (repeat until done)
6. Run task: `ask-column-name`
   - Show columns collected so far
   - Ask: "Enter the next column name (or type 'done' to finish)"
   - Enforce: snake_case, lowercase
   - Stores: appends to `context.current_db.columns[]`

7. Run task: `ask-column-type`
   - Show suggested type based on column name pattern:
     - `*_id` → BIGINT NOT NULL DEFAULT 0
     - When a column name ends in `_id`:
         - Cross-reference context.db.schema.tables for a table whose name
         matches the prefix (e.g. user_id → tbl_users)
         - If found → suggest: "This looks like a foreign key to tbl_users.
         Add FK constraint? (yes/no)"
         - If yes → add REFERENCES clause to the column definition
     - `is_*` → BOOLEAN NOT NULL DEFAULT FALSE
     - `*_at` → TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
     - `status` → INTEGER NOT NULL DEFAULT 0 CHECK (status IN (0,1))
     - `*_count` → BIGINT NOT NULL DEFAULT 0
     - `*_price`, `*_amount` → NUMERIC(18,8) NOT NULL DEFAULT 0.00000000
     - `email` → VARCHAR(132) NOT NULL DEFAULT ''
     - `phone` → VARCHAR(16) NOT NULL DEFAULT ''
     - `password` → TEXT NOT NULL DEFAULT ''
     - `*_image`, `*_url` → VARCHAR(255) NOT NULL DEFAULT ''
     - `payload`, `metadata`, `*_result` → JSON NOT NULL DEFAULT '{}'
     - default → VARCHAR(255) NOT NULL DEFAULT ''
   - Stores: in current column entry

8. Run task: `ask-column-is-enum`
   - Ask: "Does this column have a fixed set of allowed values? (enum-like)"
   - If yes → run task: `ask-column-enum-values`
   - Stores: check constraint and comment text

9. Return to step 6 until user types 'done'

---

### Phase 4 — Index Decision
10. Run task: `ask-table-indexes`
    - Agent auto-suggests indexes based on collected columns:
      - Every `*_id` (foreign key) column → suggest index
      - `status + is_deleted` compound → suggest if both exist
      - `created_at DESC` → suggest for event/log tables
    - Ask user to confirm suggested indexes or add custom ones

---

### Phase 5 — Seed Data
11. Run task: `ask-table-seed-data`
    - Ask: "Does this table need seed/initial data?"
    - Guidance: suggest YES only for reference/master data tables
    - If yes → run task: `collect-seed-data`
    - Stores: `context.current_db.seed_rows[]`

---

### Phase 6 — Summary and Generate
12. Run task: `show-db-table-summary`
    - Display complete table definition as it will be generated
    - Show: table name, file number, all columns with types, indexes, seed data
    - Ask: "Generate this table? (yes / no / change a value)"
    - If change → re-run specific task → return to this step
    - If no → abort, nothing created
    - If yes → proceed

> **Multi-agent:** Delegate to `database-architect` via Task invocation for parallel execution.
> Read `.codeninja/tasks/generate-prisma-schema.task.md` and relevant task files before generating each file.

13. Delegate to `database-agent`:
    - Generate: `<repo_root>/database/<db_type>/migrations/<number>-setup-tbl-<name>.sql`
    - Update: `<repo_root>/database/<db_type>/create-schema.sql`
    - If any indexes belong in shared file → update: `111-setup-database-indexes.sql`

14. Run task: `write-context`
    - Append table to `context.db.schema.tables`
    - Append to `context.db.schema.change_log`
    - Clear `context.current_db`

15. Run task: `show-final-summary`
