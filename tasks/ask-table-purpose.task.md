---
type: task
name: ask-table-purpose
---

Ask the user exactly this question:

"Describe what this table will store and what it is used for."

Example: "Stores registered users of the platform including their profile,
contact details, and authentication information."

Example: "Tracks trading bot configurations created by users, including
their strategy settings and current running status."

Wait for user input. Accept free text.

Validate: must be at least 10 characters (not too vague).

Store result in: `context.current_db.table_purpose`

The agent uses this description to:
- Suggest appropriate column names and types
- Determine whether standard columns (status, is_deleted) are appropriate
- Suggest relevant indexes
- Write the comment header line in the SQL file

Do not ask any other question in this task.
