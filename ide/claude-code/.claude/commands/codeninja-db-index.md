This command runs when user types /codeninja:db-index

---
type: workflow
name: db-add-index
command: "@db:add-index"
description: >
  Add a new index to an existing table. Determines whether the index belongs
  in the table's own file (new tables) or in 111-setup-database-indexes.sql
  (shared/cross-service indexes). Updates context and create-schema.sql.
---

# Workflow: @db:add-index

## Goal
Generate a properly named CREATE INDEX statement and place it in the correct
file. Follow all index naming conventions from database-agent.md.

---

## Step-by-Step Execution

### Phase 1 — Target Table
1. Run task: `ask-table-name`
   - List tables from `context.db.schema.tables`
   - Stores: `context.current_db.table_name`

---

### Phase 2 — Index Columns
2. Run task: `ask-index-columns`
   - Ask: "Which column(s) should this index cover?"
   - List available columns from `context.db.schema.tables[<table>].columns`
   - Allow selecting one or multiple columns (compound index)
   - Stores: `context.current_db.index_columns[]`

3. Run task: `ask-index-sort-order`
   - Ask: "Should any column in this index be sorted descending?"
   - Common case: `created_at DESC`, `time DESC`
   - If yes → ask which column(s) should be DESC
   - Stores: `context.current_db.index_desc_columns[]`

4. Run task: `ask-index-type`
   - Ask: "Is this a standard index or a partial index?"
   - Options:
     1. Standard index (covers all rows)
     2. Partial index (only indexes rows matching a condition)
   - If partial → ask: "Enter the WHERE condition."
     Example: `WHERE is_deleted = FALSE`
   - Stores: `context.current_db.index_where_clause`

---

### Phase 3 — File Placement
5. Run task: `ask-index-file-placement`
   - Ask: "Where should this index be defined?"
   - Options:
     1. In the table's own setup file (for new/just-created tables)
     2. In 111-setup-database-indexes.sql (for existing tables, shared use)
   - Auto-suggest option 2 if table already has a setup file in migrations
   - Stores: `context.current_db.index_file`

---

### Phase 4 — Generate
6. Agent auto-generates the index name following convention:
   - In table file: `idx_<table_without_tbl_prefix>_<columns_joined>`
   - In shared file: `idx_tbl_<table_without_tbl_prefix>_<columns_joined>`
   - Show name to user: "Index will be named: <n> — OK? (yes / rename)"

7. Confirm: "Generate this index? (yes / no)"

8. Delegate to `database-agent`:

> **Claude Code sub-agent:** Spawn sub-agent: Task(database-agent)
> The spawned agent reads `.codeninja/tasks/generate-*.task.md` for generation standards.

   - If table file placement → append to `<repo_root>/database/<db_type>/migrations/<table_file>.sql`
   - If shared file → append to `<repo_root>/database/<db_type>/migrations/111-setup-database-indexes.sql`

   Generated SQL:
   ```sql
   -- Standard
   CREATE INDEX <index_name> ON public.<table_name> (<col> [DESC], ...);

   -- Partial
   CREATE INDEX <index_name> ON public.<table_name> (<col> [DESC], ...)
     WHERE <where_clause>;
   ```

   With standard header comment:
   ```sql
   --
   -- Name: <index_name>; Type: INDEX; Schema: public
   --
   ```

9. Run task: `write-context`
   - Append index name to `context.db.schema.tables[<table>].indexes`
   - Append to `context.db.schema.change_log`
   - Clear `context.current_db`

10. Run task: `show-final-summary`
