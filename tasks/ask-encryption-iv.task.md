---
type: task
name: ask-encryption-iv
---

Generate a secure suggested value: exactly first 16 alphanumeric characters of `context.current_init.encryption_key`.

Ask the user exactly this question:

"Enter the AES-256-CBC initialization vector (must be exactly 16 characters)."

Show: "Suggested (auto-generated): [generated_value]"
Show: "Press enter to use the suggested value, or type your own."

If user presses enter without input → use the generated value.

Validate:
- MUST be exactly 16 characters
- If not 16 characters → reject and explain: "AES-256-CBC IV requires exactly 16 characters. Please try again."

Store result in: `context.current_init.encryption_iv`

Do not ask any other question in this task.
