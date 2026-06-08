---
type: task
name: ask-table-needs-soft-delete
---

Read `context.current_db.needs_status` — if true, auto-suggest YES for soft delete.

Agent determines recommendation:
- If table has status column → strongly recommend YES (soft delete pairs with status)
- Event/log tables → recommend NO (events are immutable, never "deleted")
- Reference data tables → depends on whether admin can deactivate records

Ask the user exactly this question:

"Should this table support soft delete? (is_deleted column instead of hard DELETE)"

Show recommendation: "Suggested: [YES/NO] — [reason]"

Present options:
1. Yes — add is_deleted BOOLEAN NOT NULL DEFAULT FALSE
2. No — records in this table will be hard deleted or never deleted

Wait for user selection.

Store result in: `context.current_db.needs_soft_delete`
- Option 1 → true
- Option 2 → false

Do not ask any other question in this task.
