This workflow runs when user invokes /codeninja:db:modify

---
type: workflow
name: db-modify-table
command: "@db:modify-table"
description: >
  Modify an existing table via a numbered ALTER migration file. Supports
  adding columns, renaming columns, dropping columns, changing types,
  and adding check constraints. Always generates a migration file and
  updates context.
---

# Workflow: @db:modify-table

## Goal
Generate a properly numbered ALTER TABLE migration file that modifies an
existing table. Record the change in context.db.schema.change_log so all
agents have the updated schema.

## Rules
- ALWAYS generate an ALTER file — never edit the original table setup file
- ALTER files are numbered sequentially after the last existing file
- Every change is recorded in context.db.schema.change_log
- create-schema.sql is updated after every ALTER file generated

---

## Step-by-Step Execution

### Phase 1 — Target
1. Run task: `ask-table-name`
   - List tables from `context.db.schema.tables`
   - Stores: `context.current_db.table_name`

2. Run task: `ask-modify-operation`
   - Ask: "What do you want to do?"
   - Options:
     1. Add a new column
     2. Rename a column
     3. Drop a column
     4. Change a column type
     5. Add a CHECK constraint to an existing column
     6. Add a new index
   - Stores: `context.current_db.modify_operation`

   2b. If `context.current_db.modify_operation == "add_index"`:
      → Immediately route to `@db:add-index` workflow.
      → End this workflow (no further steps needed).

---

### Phase 2 — Operation-Specific Collection

#### If "Add a new column":
3. Run task: `ask-column-name`
4. Run task: `ask-column-type`
5. Run task: `ask-column-is-enum`
6. Run task: `ask-column-position`
   - Ask: "Add column after which existing column?"
   - List current columns from context
   - Stores: `context.current_db.after_column`

Generated SQL pattern:
```sql
ALTER TABLE public.<table_name>
  ADD COLUMN <col_name> <type> NOT NULL DEFAULT <default>;
```

#### If "Rename a column":
3. Run task: `ask-old-column-name`
   - List current columns from context
4. Run task: `ask-new-column-name`
   - Enforce: snake_case, lowercase

Generated SQL pattern:
```sql
ALTER TABLE public.<table_name>
  RENAME COLUMN <old_name> TO <new_name>;
```

#### If "Drop a column":
3. Run task: `ask-old-column-name`
   - List current columns from context
   - WARN: "This will generate a DROP COLUMN migration. This is irreversible
     in production. Make sure you have removed all code references first."
   - Ask: "Confirm dropping column '<col>'? (yes/no)"

Generated SQL pattern:
```sql
ALTER TABLE public.<table_name>
  DROP COLUMN IF EXISTS <col_name>;
```

#### If "Change a column type":
3. Run task: `ask-old-column-name`
4. Run task: `ask-column-type` (new type)
   - WARN agent about potential data loss if changing to narrower type

Generated SQL pattern:
```sql
ALTER TABLE public.<table_name>
  ALTER COLUMN <col_name> TYPE <new_type> USING <col_name>::<new_type>;
```

#### If "Add a CHECK constraint":
3. Run task: `ask-old-column-name`
4. Run task: `ask-column-enum-values`

Generated SQL pattern:
```sql
ALTER TABLE public.<table_name>
  ADD CONSTRAINT chk_<table>_<col> CHECK (<col_name> IN (<values>));
COMMENT ON COLUMN public.<table_name>.<col_name> IS '<enum explanation>';
```

#### If "Add a new index":
→ Route to `@db:add-index` workflow instead.

---

### Phase 3 — File Numbering
7. Run task: `ask-table-file-number`
   - Suggest: next available number after all existing files
   - Stores: `context.current_db.file_number`

---

### Phase 4 — Confirm and Generate
8. Show summary of the ALTER operation
   - Display the exact SQL that will be generated
   - Ask: "Generate this migration? (yes / no)"

> **Multi-agent:** Delegate to `database-architect` via Task invocation for parallel execution.
> Read `.codeninja/tasks/` before generating each migration file.

9. Delegate to `database-agent`:
   - Generate: `<repo_root>/database/<db_type>/migrations/<number>-alter-tbl-<n>-<description>.sql`

   Full file structure:
   ```sql
   -- Alter tbl_<table>: <description>
   -- Migration: <number>-alter-tbl-<n>-<description>.sql
   -- Generated: <ISO date>

   BEGIN;

   ALTER TABLE public.<table_name>
     <operation>;

   -- Optional: COMMENT ON COLUMN if enum/flag column
   -- Optional: CREATE INDEX if new column needs one

   COMMIT;
   ```

   - Update: `database/<db_type>/create-schema.sql`

10. Run task: `write-context`
    - Update `context.db.schema.tables[<table>].columns`
    - Append to `context.db.schema.change_log`
    - Clear `context.current_db`

11. Run task: `show-final-summary`
