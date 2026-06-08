---
skill: mcp-and-context
scope: all-commands
loaded-for:
  - all commands (always active)
description: >
  All MCP tools available in this project, the complete context.json schema
  (including v4.0 fields), and the stale scratchpad recovery procedure.
---

# Skill: MCP and Context

## All MCP Tools

| Tool | Purpose | When to use |
|---|---|---|
| `context_read` | Load full context.json into memory | FIRST on every activation |
| `context_write` | Deep-merge updates into context.json | After every completed operation |
| `context_clear_scratchpad` | Clear current_* scratchpad key | After writing context post-workflow |
| `context_check_stale` | Detect unresolved scratchpad operations | Step 0 of every activation |
| `service_scan` | Discover all service directories on disk | Step 2 of activation; compare with context.services |
| `migration_next_number` | Get next sequential migration number | Before generating any migration file |
| `fs_read` | Read a file from disk | Before modifying any existing file |
| `fs_list` | List directory contents | When scanning project structure |
| `fs_exists` | Check if a file/directory exists | Before conditional operations |
| `file_insert_after` | Surgically insert content after a marker | route_manager.js, swagger_doc.json — never rewrite |
| `file_contains` | Check if file already contains a string | Before appending to avoid duplicates |
| `run_drift_check` | Compare context vs actual files on disk | During /codeninja:sync |
| `lint_file` | Lint a generated JS/TS file | After any JS/TS file generation |
| `analyze_middleware_order` | Verify middleware chain order | During /codeninja:audit |
| `analyze_encryption_library` | Verify encryption library usage | During /codeninja:audit |
| `analyze_language_keys` | Check i18n key consistency | During /codeninja:audit |
| `analyze_dependencies` | Scan package.json for issues | During /codeninja:audit |
| `analyze_env_file` | Check .env completeness | During /codeninja:audit |
| `validate_redis_connection` | Test Redis connectivity | During /codeninja:init |
| `validate_postgres_connection` | Test PostgreSQL connectivity | During /codeninja:init |

## Context.json Schema (v4.0)

```json
{
  "context_version": 0,
  "project_name": "",
  "initialized_at": "",
  "last_updated_at": "",
  "last_command": "",
  "repository_state": "fresh|existing",
  "project_info": {
    "summary": "",
    "detected_entities": [],
    "has_doc": false,
    "has_sow": false,
    "has_figma": false
  },
  "db": {
    "type": "postgres|mysql|mongodb",
    "orm": "none|prisma",
    "name": "", "host": "", "port": 0, "user": "",
    "schema": { "tables": {}, "change_log": [] }
  },
  "services": {
    "<service_name>": {
      "type": "nodejs|reactjs",
      "language": "javascript|typescript",
      "hashing_library": "bcryptjs|argon2",
      "port": 0,
      "client_type": "reactjs|app",
      "encrypted_transport": true,
      "supported_languages": ["en"],
      "encryption_key": "",
      "encryption_iv": "",
      "api_key": "",
      "modules": [],
      "linked_service": "",
      "linked_service_port": 0
    }
  },
  "api_routes": [],
  "change_log": [],
  "current_init": {},
  "current_api": {},
  "current_action": {}
}
```

**New v4.0 fields:**
- `db.orm` — "none" (raw driver) or "prisma" (Prisma ORM)
- `services[name].language` — "javascript" or "typescript"
- `services[name].hashing_library` — "bcryptjs" or "argon2"

## Context Rules

- `context_write` deep-merges — it never replaces the whole file
- `change_log` is append-only — never delete or modify entries
- `context_version` auto-increments on each write
- Stale scratchpad: if `context_check_stale` returns unresolved keys, resolve them before any other operation
- After every completed workflow: call `context_write` then `context_clear_scratchpad`

## Stale Scratchpad Recovery

If `context_check_stale` returns stale `current_*` keys:
1. Read the stale key contents
2. Ask user: "There's an unfinished [operation] — continue it or discard?"
3. If continue: resume the workflow from the summary step
4. If discard: call `context_clear_scratchpad` for that key, then proceed
