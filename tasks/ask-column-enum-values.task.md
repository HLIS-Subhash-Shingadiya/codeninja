---
type: task
name: ask-column-enum-values
---

Read the last column in `context.current_db.columns`.
Let col = that column.

Ask the user exactly this question:

"Enter the allowed values for '[col_name]', separated by commas."

Example input: I, S, L
Example input: Pending, Running, Completed
Example input: 0, 1

Wait for user input.

Parse the input into a list of values.
Trim whitespace from each value.

Ask the user exactly this question:

"Now provide a short label for each value (for the COMMENT)."

Show each value and ask for its label:
"What does '[value]' mean?"

Example:
  'I' → Intraday
  'S' → Short Term
  'L' → Long Term

Collect one label per value (one at a time).

Build the COMMENT string:
  Format: '[value1] = [label1], [value2] = [label2], ...'
  Example: 'I = Intraday, S = Short Term, L = Long Term'

Store results in `context.current_db.columns[last]`:
  - `check_values`: ["I", "S", "L"]
  - `check_comment`: "I = Intraday, S = Short Term, L = Long Term"
  - `default_value`: first value in the list (user can override)

Also ask:
"What should the DEFAULT value be for this column?"
Show options: [list of allowed values]

Store: `context.current_db.columns[last].default_value`

Do not ask any other question in this task after collecting all labels and default.
