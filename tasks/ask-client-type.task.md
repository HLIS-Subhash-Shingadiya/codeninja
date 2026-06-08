---
type: task
name: ask-client-type
---

Ask the user exactly this question:

"Who will be consuming this API?"

Present options:
1. ReactJS web frontend — uses crypto-js for encryption
2. Mobile / desktop app — uses cryptlib for encryption

Wait for user selection.

Store result in: `context.current_init.client_type`
- Option 1 → "reactjs"
- Option 2 → "app"

This value determines:
- Which encryption library is used in utilities/encryption.js
- Whether enc_dec.html or enc_dec.php is generated

Do not ask any other question in this task.