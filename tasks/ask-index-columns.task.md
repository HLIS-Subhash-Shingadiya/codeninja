---
type: task
name: ask-index-columns
---

Read `context.current_db.table_name` and `context.db.schema.tables[<table>].columns`
to list available columns.

Display current columns:
"Columns in '[table_name]':
  1. id
  2. user_id
  3. email
  4. status
  5. is_deleted
  6. created_at
  ..."

Ask the user exactly this question:

"Which column should this index cover?"

Wait for user selection (select one column number).

Store first column in: `context.current_db.index_columns = [<col>]`

Then ask:

"Is this a single-column index or a compound index (multiple columns)?"

Present options:
1. Single column — done
2. Compound — add another column

If compound:
  Repeat: "Add the next column to this index (or 'done' to finish)."
  Show remaining columns not yet selected.
  Append each selection to `context.current_db.index_columns[]`
  Until user selects 'done' or all columns are selected.

  Note on compound index order:
  "Tip: Put the most selective column first (e.g. email before is_deleted)."

Store final list in: `context.current_db.index_columns[]`

Do not ask any other question in this task.
