This workflow runs when user invokes /codeninja:db:drop

---
type: workflow
name: db-drop-table
command: "@db:drop-table"
description: >
  Generate a DROP TABLE migration file for an existing table. Removes the
  table from context, updates create-schema.sql, and records the drop in
  change_log. Never deletes the original setup file — history is preserved.
---

# Workflow: @db:drop-table

## Goal
Safely generate a DROP TABLE migration. The original setup file is preserved
for history. The schema runner will execute the drop when run.

## Rules
- NEVER delete the original <number>-setup-tbl-<n>.sql file
- ALWAYS generate a new numbered drop migration file
- ALWAYS warn the user about irreversibility
- Records in change_log with full before-state for rollback reference

---

## Step-by-Step Execution

### Phase 1 — Target
1. Run task: `ask-table-name`
   - List tables from `context.db.schema.tables`
   - Stores: `context.current_db.table_name`

---

### Phase 2 — Impact Analysis
2. Agent scans `context`:
   - Check `context.api_routes` for any routes that reference this table as `primary_table`
   - Check `context.services` for any modules using this table
   - Check `context.db.schema.tables` for any other tables with FK columns pointing here

3. If references found:
   - Display warning:
     ```
     ⚠ WARNING: This table is referenced by:
       - [service]/modules/[Module] (primary_table)
       - tbl_<other_table>.user_id → tbl_users (FK dependency)
     
     Dropping this table will break these references.
     Make sure to update or remove dependent code first.
     ```
   - Ask: "Do you still want to proceed? (yes / no)"
   - If no → abort

4. Final confirmation:
   - Ask exactly: "Type the table name to confirm the drop."
   - Must match exactly — if wrong → abort
   - Stores: confirmation

---

### Phase 3 — File Numbering
5. Run task: `ask-table-file-number`
   - Suggest: next available number
   - Stores: `context.current_db.file_number`

---

### Phase 4 — Generate

> **Multi-agent:** Delegate to `database-architect` via Task invocation for parallel execution.
> Read `.codeninja/tasks/` before generating the drop migration file.

6. Delegate to `database-agent`:
   - Generate: `<repo_root>/database/<db_type>/migrations/<number>-drop-tbl-<n>.sql`

   File contents:
   ```sql
   -- Drop tbl_<table_name>
   -- Migration: <number>-drop-tbl-<n>.sql
   -- Generated: <ISO date>
   -- WARNING: This migration is irreversible in production.
   -- Original table definition: <original_setup_file>

   BEGIN;

   DROP TABLE IF EXISTS public.<table_name> CASCADE;

   COMMIT;
   ```

   - Update: `database/<db_type>/create-schema.sql`
     - Keep the original `\i <setup_file>` entry
     - Add the drop file entry AFTER it

7. Run task: `write-context`
   - Move table from `context.db.schema.tables` → save columns snapshot
   - Append to `context.db.schema.change_log`:
     ```json
     {
       "type": "table_dropped",
       "table": "<table_name>",
       "snapshot": { "<full column list saved here>" },
       "file": "<drop_file_path>"
     }
     ```
   - Clear `context.current_db`

8. Run task: `show-final-summary`
