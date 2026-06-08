---
type: task
name: ask-api-key
---

Generate a secure suggested value: random 32-character alphanumeric string.

Ask the user exactly this question:

"Enter the API key for this service (used in x-api-key header)."

Show: "Suggested (auto-generated): [generated_value]"
Show: "Press enter to use the suggested value, or type your own."

If user presses enter without input → use the generated value.

Validate:
- Minimum 16 characters
- No spaces

Store result in: `context.current_init.api_key`

Do not ask any other question in this task.
