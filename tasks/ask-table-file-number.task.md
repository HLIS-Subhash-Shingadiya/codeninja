---
type: task
name: ask-table-file-number
---

Scan the `database/<db_type>/migrations/` directory (from context.db.type).

Read all existing filenames and extract their numeric prefixes.
Find the highest existing number.

Suggest: highest_number + 1

Special rule: if the file being created is a shared index file, always suggest 111
(or the next available number above 100 if 111 is taken).

Display to user:

"Existing migration files: [list filenames in order]"
"Next available number: [suggested_number]"

Ask the user exactly this question:

"Enter the file number for this migration."

Show suggested default: [suggested_number]

If user presses enter without input → use suggested value.

Validate:
- Must be a positive integer
- Must not already be in use by an existing file
- If conflict → inform user and ask again

Store result in: `context.current_db.file_number`

Do not ask any other question in this task.
