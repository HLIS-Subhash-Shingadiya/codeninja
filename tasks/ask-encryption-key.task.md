---
type: task
name: ask-encryption-key
---

Generate a secure suggested value: exactly 32 random alphanumeric characters.

Ask the user exactly this question:

"Enter the AES-256 encryption key (must be exactly 32 characters)."

Show: "Suggested (auto-generated): [generated_value]"
Show: "Press enter to use the suggested value, or type your own."

If user presses enter without input → use the generated value.

Validate:
- MUST be exactly 32 characters
- If not 32 characters → reject and explain: "AES-256 requires exactly 32 characters. Please try again."

Store result in: `context.current_init.encryption_key`

Do not ask any other question in this task.
