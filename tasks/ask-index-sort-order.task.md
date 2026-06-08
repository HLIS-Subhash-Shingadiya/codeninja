---
type: task
name: ask-index-sort-order
---

Read `context.current_db.index_columns` to check which columns are in the index.

Auto-detect: if any column in index_columns ends in `_at` or is named `time`
or `event_time` → strongly suggest DESC for that column.

If no timestamp-like columns in index → skip this task entirely and
set `context.current_db.index_desc_columns = []`.

Ask the user exactly this question:

"Should any column in this index be sorted in descending order (DESC)?"

Show suggestion if applicable:
"Suggested: '[col_name]' DESC — common for timestamp columns used in
ORDER BY ... DESC queries."

Present options:
1. Yes — one or more columns should be DESC
2. No — all columns ascending (default)

Wait for user selection.

If Yes:
  For each column in `context.current_db.index_columns`:
    Ask: "Should '[col]' be ASC or DESC?"
    Options: 1. ASC (default)  2. DESC
    Store per-column sort direction.

Store result in: `context.current_db.index_desc_columns[]`
(list of column names that should be DESC)

Do not ask any other question in this task.
