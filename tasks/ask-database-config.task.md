---
type: task
name: ask-database-config
---

## Purpose
Collects all database connection details in a single grouped display.
Only called in manual init mode. In fast mode, these values are
auto-populated by generate-fast-defaults.

Read `context.db.type` to determine the correct port default.

## Display

Show this grouped prompt:
```
DATABASE CONNECTION
───────────────────────────────────────────
Database name   : [cursor — required]
Database host   : localhost
Database port   : [5432 / 3306 / 27017 based on db type]
Database user   : [cursor — required]
Database password: (leave blank — added to .env manually)
───────────────────────────────────────────
Press ENTER on any field to accept the shown default.
Name and user are required — no default exists for them.
```

## Field Rules

### Database name
- Required — no default
- Validate: lowercase, no spaces, underscores allowed
- Example: ledgersystem, myapp_db
- Store in: `context.db.name`

### Database host
- Default: `localhost`
- If user presses enter → use "localhost"
- Store in: `context.db.host`

### Database port
- Default: determined by `context.db.type`:
  - postgresql → 5432
  - mysql → 3306
  - mongodb → 27017
- If user presses enter → use the type default
- Validate: must be a valid port number (1–65535)
- Store in: `context.db.port`

### Database user
- Required — no default
- Store in: `context.db.user`

### Database password
- Not collected here — intentionally left out
- The .env file will have `DB_PASSWORD=` blank
- Developer fills it in manually after generation
- This is a security practice — passwords are never stored in context

## After Collection

Inform user:
"Database config saved. Host: [host]:[port], DB: [name], User: [user]"

Do not ask any other question in this task.