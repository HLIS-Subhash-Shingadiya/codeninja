---
type: task
name: ask-column-name
---

Read `context.current_db.columns` to show columns collected so far.

If columns already exist, display them:
"Columns defined so far:
  [n]. [col_name] — [type]
  ..."

Agent suggests next column based on `context.current_db.table_purpose`
and common patterns. For example:
- User tables → suggest: first_name, last_name, email, phone, password, profile_image
- Bot tables → suggest: user_id, bot_name, symbol, strategy, status
- Notification tables → suggest: user_id, content, is_read

Show suggestion if available:
"Suggested next column: [suggestion] (press enter to use, or type your own)"

Ask the user exactly this question:

"Enter the next column name (or type 'done' to finish adding columns)."

Wait for user input.

Validate:
- Must be lowercase snake_case
- No spaces or camelCase
- Must not already exist in `context.current_db.columns`
- If 'done' → end column collection loop

If input is camelCase (e.g. 'userId') → auto-convert to snake_case ('user_id')
and inform the user: "Converted to snake_case: user_id"

Store result in: new entry appended to `context.current_db.columns[]`

Do not ask any other question in this task.
