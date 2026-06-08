---
type: task
name: ask-design-target
---

Ask the user exactly this question:

"What would you like to design?"

Present options:
1. New feature (end-to-end: DB + API + frontend)
2. New API endpoint only
3. Database schema change
4. Full new module (controller + service + model + routes)

Wait for user selection.

Store result in: `context.current_design.type`
- Option 1 → "feature"
- Option 2 → "api"
- Option 3 → "db_change"
- Option 4 → "module"

Do not ask any other question in this task.
