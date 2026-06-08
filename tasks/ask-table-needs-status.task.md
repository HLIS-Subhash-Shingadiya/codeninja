---
type: task
name: ask-table-needs-status
---

Read `context.current_db.table_purpose` to inform the suggestion.

Agent determines a recommendation based on table type:
- User/entity tables (users, admins, bots, products) → recommend YES
- Event/log/audit tables (notifications, patterns, chart events) → recommend NO
- Reference/lookup tables (country, strategy modules) → recommend NO (use is_deleted only if needed)
- Join/pivot tables → recommend NO

Ask the user exactly this question:

"Should this table include a 'status' column? (0 = Active, 1 = Inactive)"

Show recommendation: "Suggested: [YES/NO] — [reason based on table purpose]"

Present options:
1. Yes — add status INTEGER NOT NULL DEFAULT 0 CHECK (status IN (0,1))
2. No — this table does not need a status column

Wait for user selection.

Store result in: `context.current_db.needs_status`
- Option 1 → true
- Option 2 → false

Do not ask any other question in this task.
