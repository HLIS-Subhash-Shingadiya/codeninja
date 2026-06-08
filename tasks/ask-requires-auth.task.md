---
type: task
name: ask-requires-auth
---

Ask the user exactly this question:

"Does this endpoint require authentication?"

Present options:
1. Yes — apply API key + JWT middleware
2. API key only — apply headerValidator middleware only
3. No — public endpoint, no auth middleware

Wait for user selection.

Store result in: `context.current_api.requires_auth`
- Option 1 → "full"
- Option 2 → "api_key_only"
- Option 3 → "none"

Do not ask any other question in this task.
