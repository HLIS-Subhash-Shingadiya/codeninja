---
type: task
name: ask-seed-row-values
---

Read `context.current_db.columns` to know what columns exist.
Read `context.current_db.seed_rows` to know which row number we are on.

Let current_row = length of seed_rows + 1.
Let total_rows = context.current_db.seed_count.

Display: "Entering values for row [current_row] of [total_rows]"

For each column in `context.current_db.columns`
(SKIP: `id` — auto-generated, `created_at` — auto-set):

  Ask the user exactly this question:
  "[col_name] ([type]):"

  Show additional context if available:
  - If column has CHECK constraint → show: "Allowed: [values]"
  - If column has DEFAULT → show: "Default: [default] (press enter to use)"
  - If column is `password` → warn: "⚠ Enter encrypted/hashed value only. Never plaintext."
  - If column is BOOLEAN → show: "Enter: true or false"
  - If column is a NUMERIC → show expected format: "Example: 0.00000000"

  Wait for user input.

  If user presses enter on a column with a DEFAULT → use the DEFAULT value.

  Validate:
  - CHECK constraint values → must match allowed list
  - BOOLEAN → must be true/false
  - INTEGER → must be numeric
  - NUMERIC → must match precision format

  Store: value for this column in current row

After all columns collected for this row:
  Append complete row object to `context.current_db.seed_rows[]`

Do not ask any other question in this task beyond column value collection.
