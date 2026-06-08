---
type: task
name: ask-hashing-library
---

Condition: only run if `context.current_init.init_mode == "manual"` AND
`context.current_init.project_type == "nodejs"`.
In fast mode, `generate-fast-defaults` sets `hashing_library = "bcryptjs"`
automatically — skip this task.

Ask the user exactly this question:

"Which password hashing library should this service use?"

Present options:
1. bcryptjs — pure JavaScript, no native bindings, easier to install (recommended)
2. argon2 — stronger algorithm, requires native build tools

Wait for user selection.

Store result in: `context.current_init.hashing_library`
- Option 1 → "bcryptjs"
- Option 2 → "argon2"

Show confirmation based on selection:
- bcryptjs → "bcryptjs will be added to package.json. Passwords will be hashed
  with bcrypt (SALT_ROUNDS = 12)."
- argon2 → "argon2 will be added to package.json. Passwords will be hashed
  with argon2id. Native build tools (node-gyp) must be available."

Do not ask any other question in this task.
