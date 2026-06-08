---
type: task
name: ask-index-file-placement
---

Read `context.current_db.table_name` and check if that table's setup file
already exists in `database/<db_type>/migrations/`.

Auto-suggest based on context:
- If table was JUST created in this session → suggest option 1 (table's own file)
- If table already existed before this session → suggest option 2 (shared index file)

Ask the user exactly this question:

"Where should this index be defined?"

Present options:
1. In the table's own setup file
   (e.g. 7-setup-tbl-user-bots.sql)
   → Best for: indexes tightly coupled to this table's structure

2. In the shared index file (111-setup-database-indexes.sql)
   → Best for: indexes added after initial setup, cross-service use

Show suggestion: "Suggested: [option] — [reason]"

Wait for user selection.

Store result in: `context.current_db.index_file`
- Option 1 → "table_file"
- Option 2 → "shared_file"

Do not ask any other question in this task.
