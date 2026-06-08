---
type: task
name: ask-orm-type
---

# Task: ask-orm-type

Condition: if `context.current_init.init_mode == "fast"` → skip this task,
set `context.db.orm = "none"` silently, return.

Ask: "How would you like to interact with the database?"

Options:
1. Raw driver (default) — direct SQL with pg / mysql2 / mongoose; generates config/database.js
2. Prisma ORM — schema-first ORM; generates prisma/schema.prisma + config/prisma.js

Guidance to show the user:
- Raw driver: full SQL control, better for complex queries and existing DBA workflows
- Prisma: type-safe queries, auto-generated client, faster development (pairs well with TypeScript)

If `context.db.orm` is already set from a previous service init, ask:
"Existing services use [current value]. Keep the same? (yes / change)"

Stores: `context.db.orm` ("none" | "prisma")

Do not ask any other question in this task.
