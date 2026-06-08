---
type: task
name: ask-database-type
---

Check `context.db.type` first.

If `context.db.type` already exists:
  Inform user: "Your project is already using [db_type]."
  Ask: "Do you want to use the same database for this service?"
  - If yes → store existing value → return
  - If no → continue asking

Ask the user exactly this question:

"Which database will this service use?"

Present options:
1. PostgreSQL
2. MySQL
3. MongoDB

Wait for user selection.

Store result as:
- PostgreSQL → `context.db.type = "postgresql"`
- MySQL → `context.db.type = "mysql"`
- MongoDB → `context.db.type = "mongodb"`

Do not ask any other question in this task.
