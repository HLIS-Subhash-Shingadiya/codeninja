# codeninja — Project Intelligence for GitHub Copilot (v4.0)

This file is auto-loaded by GitHub Copilot Agent Mode.

---

## Activation Sequence (every session)
1. Call `context_check_stale` — resolve stale operations first
2. Call `context_read` — load full project context
3. Call `service_scan` — compare with `context.services`; if drift → suggest `/codeninja:sync`
4. Load `context.project_info` — use for all suggestions throughout session

## Context Rules
- NEVER read/write context.json directly — always `context_read` / `context_write`
- `context_write` deep-merges — never overwrites
- `change_log` is append-only
- After every completed workflow → call `context_clear_scratchpad` for relevant `current_*` key

## Keyword Routing
| Trigger | Specialist Domain |
|---|---|
| express, node, api, service, encryption, typescript | NodeJS standards |
| react, frontend, ui, component, page | ReactJS standards |
| postgres, mysql, db, schema, migration, table, prisma, orm | Database standards |
| `/codeninja:db:*` | always Database standards |

## Batch Generation Rule
ONE confirmation per operation → generate ALL files silently after confirmation, no per-file prompts.

## Response Style
- One question at a time
- Confirm before creating or modifying files
- `database/` folder ALWAYS at repository root
- After every scaffolding operation → show final summary

## All Available Commands
| Command | Description |
|---|---|
| `/codeninja:init` | Bootstrap NodeJS service (JS/TS, raw/Prisma), ReactJS app, or database |
| `/codeninja:api` | Add new API endpoint (route + model + swagger) |
| `/codeninja:design` | Plan feature before coding |
| `/codeninja:audit` | Security and quality review |
| `/codeninja:test` | Generate Jest + Supertest tests |
| `/codeninja:refactor` | Rename/restructure with context tracking |
| `/codeninja:sync` | Rebuild context.json from repo |
| `/codeninja:explain` | Explain any file, function, or concept |
| `/codeninja:review` | Code review with severity-ranked findings |
| `/codeninja:debug` | Diagnose and fix bugs |
| `/codeninja:optimize` | Performance analysis with concrete fixes |
| `/codeninja:db:create` | New table with migration file |
| `/codeninja:db:modify` | Alter table via migration |
| `/codeninja:db:index` | Add index |
| `/codeninja:db:drop` | Drop table (safety-checked) |
| `/codeninja:db:seed` | Add seed data |
| `/codeninja:db:sync` | Rebuild DB schema context from migrations |
| `/codeninja:modularize` | Extract ReactJS layout components |
| `/codeninja:validate-page` | Add form validation to ReactJS page |
| `/codeninja:integrate-api` | Wire ReactJS forms to backend |

## MCP Tools Quick Reference
| Tool | Purpose | When |
|---|---|---|
| `context_read` | Load context.json | First on every activation |
| `context_write` | Deep-merge updates | After every completed operation |
| `context_clear_scratchpad` | Clear current_* key | After writing context |
| `context_check_stale` | Detect unresolved ops | Step 0 of activation |
| `service_scan` | Discover services on disk | Step 2 of activation |
| `migration_next_number` | Next sequential migration # | Before any migration file |
| `file_insert_after` | Surgical insert | route_manager, swagger — never rewrite |
| `file_contains` | Check for string | Before appending |
| `lint_file` | Lint generated JS/TS | After generation |

## MCP Server Setup
Add to your VS Code MCP settings:
```json
{
  "mcpServers": {
    "codeninja": {
      "command": "node",
      "args": ["${workspaceFolder}/.codeninja/mcp-server.js"]
    }
  }
}
```
