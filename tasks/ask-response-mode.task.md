---
type: task
name: ask-response-mode
---

Ask the user exactly this question:

"What response code format should API responses use?"

Show guidance:
"This controls what the 'code' field in every API response contains.

  Standard HTTP mode — the 'code' field echoes the HTTP status code.
    Example success:  { code: 200, message: '...', data: {...} }
    Example failure:  { code: 401, message: '...' }

  Company mode (0/1) — the 'code' field uses internal status values.
    1  = success
    0  = failure / business logic error
   -1  = authentication error
    Example success:  { code: 1, message: '...', data: {...} }
    Example failure:  { code: 0, message: '...' }

Both modes always send the correct HTTP status code on the wire (200,
401, 500 etc). This setting only controls what goes inside the response
body's 'code' field."

Present options:
1. Standard HTTP codes — code field mirrors the HTTP status (200, 401, 500…)
2. Company codes — code field uses 1 / 0 / -1 internal values

Wait for user selection.

Store result in: `context.current_init.response_mode`
- Option 1 → "http"
- Option 2 → "company"

Do not ask any other question in this task.