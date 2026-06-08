---
type: task
name: ask-database-port
---

Read `context.db.type` to determine the suggested default:
- postgresql → 5432
- mysql → 3306
- mongodb → 27017

Ask the user exactly this question:

"Enter the database port."

Show suggested default based on db type.

If user presses enter without input → use the suggested default.

Validate: must be a valid port number (1–65535).

Store result in: `context.db.port`

Do not ask any other question in this task.
