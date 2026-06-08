This workflow runs when user invokes /codeninja:db:seed

---
type: workflow
name: db-seed
command: "@db:seed"
description: >
  Add or update seed data for a table. For reference/master data tables,
  seed goes inside the table setup file. For all others, a standalone seed
  file is generated in the seeds/ folder.
---

# Workflow: @db:seed

## Goal
Generate properly formatted INSERT seed data for a table. Determine whether
seed belongs in the table file or a standalone seed file.

## Rules
- Passwords in seed data must be pre-encrypted — agent must ask for encrypted value
- Never generate plaintext passwords in any file
- Multi-row INSERT format always (single INSERT with multiple value tuples)
- Seed file naming: `<repo_root>/database/<db_type>/seeds/<table_name>_seed.sql`

---

## Step-by-Step Execution

### Phase 1 — Target
1. Run task: `ask-table-name`
   - List tables from `context.db.schema.tables`
   - Stores: `context.current_db.table_name`

---

### Phase 2 — Seed File Type
2. Agent checks if table is a reference/master table:
   - Reference tables (seed goes IN setup file): tbl_country, tbl_app_content,
     tbl_strategy_modules, tbl_admin, any lookup table
   - All others: standalone seed file in seeds/

   Ask: "Where should this seed data go?"
   Options:
   1. Append to the table's setup file (for reference/master data)
   2. Create a standalone seed file in seeds/ (for dev/test data)

   Stores: `context.current_db.seed_target`

---

### Phase 3 — Data Collection
3. Show column list for the table from context.
   
4. Run task: `ask-seed-rows-count`
   - Ask: "How many rows do you want to seed?"
   - Stores: `context.current_db.seed_count`

5. For each row (repeat seed_count times):
   Run task: `ask-seed-row-values`
   - For each column (excluding `id` and `created_at` — auto-generated):
     - Ask the value one column at a time
     - If column is `password` → warn: "Enter the encrypted/hashed value only. Never store plaintext."
     - If column has CHECK constraint → show allowed values
     - If column has DEFAULT → offer to use default (user can press enter to skip)
   - Stores: appends to `context.current_db.seed_rows[]`

---

### Phase 4 — Generate
6. Show full INSERT preview to user
   - Ask: "Generate this seed data? (yes / no)"

> **Multi-agent:** Delegate to `database-architect` via Task invocation for parallel execution.
> Read `.codeninja/tasks/collect-seed-data.task.md` before generating seed data.

7. Delegate to `database-agent`:

   If appending to setup file:
   - Read existing setup file
   - Append after the GRANT line:
   ```sql
   INSERT INTO public.<table_name> (<col1>, <col2>, ...) VALUES
   (<val1a>, <val2a>, ...),
   (<val1b>, <val2b>, ...);
   ```

   If standalone seed file:
   - Generate: `database/<db_type>/seeds/<table_name>_seed.sql`
   ```sql
   -- Seed data for <table_name>
   -- Environment: development
   -- Generated: <ISO date>

   INSERT INTO public.<table_name> (<col1>, <col2>, ...) VALUES
   (<val1a>, <val2a>, ...),
   (<val1b>, <val2b>, ...);
   ```

8. Run task: `write-context`
   - Append to `context.db.schema.change_log`:
     `{ "type": "seed_added", "table": "<n>", "rows": <count> }`
   - Clear `context.current_db`

9. Run task: `show-final-summary`
