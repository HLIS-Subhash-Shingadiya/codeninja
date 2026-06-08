---
type: task
name: ask-database-name
---

Ask the user exactly this question:

"Enter the database name."

Example: ledgersystem, myapp_db

Wait for user input.

Validate: lowercase, no spaces, underscores allowed.

Store result in: `context.db.name`

Do not ask any other question in this task.
