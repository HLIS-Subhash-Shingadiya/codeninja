---
type: task
name: generate-fast-defaults
---

This task auto-populates all non-essential context values silently
when `context.current_init.init_mode == "fast"`. It runs after the
essential questions are collected and before show-init-summary.

This task only runs for `project_type == "nodejs"`.
For `project_type == "reactjs"` — security values are inherited from
the linked backend via ask-linked-service and are never generated here.
The port and package defaults below still apply to reactjs.

## Values to Auto-Generate

### Database Config (nodejs only, if not already set)
- `context.db.host` → set to `"localhost"` if not already in context
- `context.db.port` → set based on `context.db.type`:
  - postgresql → `5432`
  - mysql → `3306`
  - mongodb → `27017`

### Service Port
- Scan all port values in `context.services`
- Find the highest port currently in use
- Set `context.current_init.port` → highest + 1
- If no services exist yet → set to `1001`
- Ensure the result does not conflict with any existing port

### Package Info
- `context.current_init.package_name` → same value as
  `context.current_init.service_name`
- `context.current_init.author` → empty string `""`

### Security Values (nodejs only — never run for reactjs)
Generate all three using cryptographically random characters from the
set: `ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789`

- `context.current_init.api_key` → 32 random characters
- `context.current_init.encryption_key` → exactly 32 random characters
- `context.current_init.encryption_iv` → first 16 characters of
  `context.current_init.encryption_key`
  Always derived from the key — never randomly generated.
  Since encryption_key is always 32 characters, the first 16
  characters are always exactly 16. No separate validation needed.

Validate after generation:
- encryption_key must be exactly 32 characters — regenerate if not
- encryption_iv must equal the first 16 characters of encryption_key —
  re-derive if not

### Language and Hashing Library
- `language` → "javascript" (TypeScript requires manual selection — never auto-picked in fast mode)
- `hashing_library` → "bcryptjs" (fast mode default — pure JS, no native build tools required)

### ORM Default (nodejs only, if not already set)
- `context.db.orm` → "none" if not already set (raw driver — Prisma requires manual selection)

### Redis Config (nodejs only — skip for reactjs)
- `context.current_init.redis_host` → `"localhost"`
- `context.current_init.redis_port` → `6379`

## Important Rules

- Never overwrite a value that was already explicitly set by a
  previous ask-* task in this session.
- Check each key before setting: if it already has a non-empty value
  in `context.current_init` → skip it.
- This task is silent — it does not print anything to the user.
  All auto-generated values will be visible in show-init-summary
  where the user can review and change them.

Do not ask any question. Do not produce any output.
Store all values and return.