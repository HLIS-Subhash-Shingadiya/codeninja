---
type: task
name: ask-seed-rows-count
---

Read `context.current_db.table_name` to show context.

Ask the user exactly this question:

"How many rows do you want to seed into '[table_name]'?"

Wait for user input.

Validate:
- Must be a positive integer
- Maximum 500 rows per seed operation (for performance)
- If more than 500 → inform: "For large datasets, consider importing a CSV
  directly into the database. Seed files work best for small reference data."

Store result in: `context.current_db.seed_count`

Do not ask any other question in this task.
