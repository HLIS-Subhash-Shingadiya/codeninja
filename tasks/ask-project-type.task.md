---
type: task
name: ask-project-type
---

Ask the user exactly this question:

"What type of project would you like to initialize?"

Present options:
1. NodeJS API service
2. ReactJS frontend
3. Database only (schema + migrations, no application code)

Wait for user selection.

Validate: must be one of the three options.

Store result as:
- `nodejs` → `context.current_init.project_type = "nodejs"`
- `reactjs` → `context.current_init.project_type = "reactjs"`
- `database-only` → `context.current_init.project_type = "database-only"`

Do not ask any other question in this task.
