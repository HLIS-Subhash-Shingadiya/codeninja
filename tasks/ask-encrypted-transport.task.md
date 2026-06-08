---
type: task
name: ask-encrypted-transport
---

Ask the user exactly this question:

"Should request and response bodies be AES encrypted in transit?"

Show guidance:
"If yes — all API responses will be encrypted using AES-256-CBC before
sending. The client must decrypt them. API key and IV will still be
collected and used for password encryption regardless of this choice."

Present options:
1. Yes — encrypt request and response bodies
2. No — plain JSON transport (encryption only used for passwords)

Wait for user selection.

Store result in: `context.current_init.encrypted_transport`
- Option 1 → true
- Option 2 → false

Do not ask any other question in this task.