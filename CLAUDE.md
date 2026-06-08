# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this project is

codeninja is an npm package (v4.0.0) that installs AI agent scaffolding into a user's project. Running `npx codeninja init` copies files from this repo into the target project's `.codeninja/`, `.agents/`, `.cursor/`, `.github/`, or `.claude/` directories depending on IDE.

It is not a runnable web application. There is no build step, no test suite, and no dev server.

## Current version: 4.0.1

v4.0.1 adds: Updated README to highlight v4.0 features prominently.

v4.0.0 adds: Claude Code IDE support, true multi-agent parallel execution, TypeScript support for NodeJS, Prisma ORM option, password hashing (bcryptjs/argon2) replacing AES for passwords, and 5 previously-missing task files.

## Development commands

Test the CLI locally against the current directory:
```bash
node cli.js init
node cli.js init --ide=cursor
node cli.js init --ide=vscode
node cli.js init --ide=antigravity
node cli.js init --ide=claude-code
node cli.js init --ide=all
```

Test the MCP server standalone:
```bash
node mcp-server.js
```

Publish to npm:
```bash
npm publish
```

## Architecture

### Installer layer (`cli.js`)

Detects IDE in priority order, then copies the matching subdirectory from `ide/` into the target project. Also copies `agent/`, `commands/`, `tasks/`, and `mcp-server.js` into `.codeninja/`. Creates `context/context.json` skeleton.

**Detection priority (highest first):**
1. Claude Code — checks for `.claude/` directory → installs `ide/claude-code/`
2. Antigravity — checks for `.agents/` → installs `ide/antigravity/`
3. Cursor — checks for `.cursor/` → installs `ide/cursor/`
4. VS Code — checks for `.vscode/` → installs `ide/vscode/`

### IDE templates (`ide/`)

Four subdirectories, each containing the exact file tree to copy:
- `ide/claude-code/` → `.claude/` (CLAUDE.md orchestrator + agents/ + commands/)
- `ide/antigravity/` → `.agents/` (personas + skills + workflows)
- `ide/cursor/` → `.cursor/rules/` + `.cursor/mcp.json`
- `ide/vscode/` → `.github/copilot-instructions.md` + `.vscode/instructions/` + `.vscode/mcp.json`

**Replication rule:** When editing agent behavior, ALWAYS edit canonical source files first (`agent/`, `commands/`, `tasks/`), then replicate to relevant IDE files. The `tasks/` directory is a live shared reference — all IDEs read from `.codeninja/tasks/` at runtime, so task changes propagate automatically. Agent persona files must be manually copied verbatim to each IDE's persona/agent directory.

### MCP server (`mcp-server.js`)

Implements ~30 MCP tools over stdio. All context reads/writes go through `context_read` / `context_write` tools — never direct file access. Key tools: `context_read`, `context_write`, `context_check_stale`, `context_clear_scratchpad`, `service_scan`, `migration_next_number`, `fs_read`, `fs_list`, `file_insert_after`, `file_contains`, `lint_file`, `run_drift_check`, `analyze_*`, `validate_*`.

### Agent personas (`agent/`)

Four markdown files defining how the AI agent behaves when installed in a user's project:
- `global-agent.md` — orchestrator; routes to specialists; runs activation sequence on every session; spawns sub-agents in parallel
- `nodejs-agent.md` — Express API scaffolding; includes TypeScript support, password hashing, ORM branching
- `reactjs-agent.md` — React 18+ frontend scaffolding
- `database-agent.md` — PostgreSQL/MySQL/MongoDB schema management; includes Prisma support

### Workflows (`commands/`)

One `.workflow.md` per slash command (e.g. `/codeninja:api`, `/codeninja:db:create`). Workflows orchestrate multi-step interactions: ask questions one at a time, confirm once, then generate all files silently.

### Tasks (`tasks/`)

Atomic units called by workflows. Prefixed by type: `ask-*.task.md` (prompt user — exactly ONE question per file), `generate-*.task.md` (emit file content), `show-*.task.md` (display summary), `detect-*.task.md` (inspect repo state), unprefixed coordinators (e.g. `collect-seed-data.task.md` — runs multiple ask-* tasks in a loop).

**Task naming convention (critical):**
- `ask-*` tasks MUST ask exactly ONE question and MUST end with: "Do not ask any other question in this task."
- Multi-question orchestrators must NOT use the `ask-*` prefix — use a descriptive name like `collect-seed-data`
- `generate-*` tasks must include a Language Branch section (JS vs TS output variants)

### Context (`context/context.json`)

Shared state across all agents and sessions. Schema v4.0 keys:

```json
{
  "project_info": { ... },
  "db": {
    "type": "postgresql|mysql|mongodb",
    "orm": "none|prisma",
    "schema": { "tables": [] },
    "change_log": []
  },
  "services": {
    "<name>": {
      "language": "javascript|typescript",
      "hashing_library": "bcryptjs|argon2",
      ...
    }
  },
  "api_routes": [],
  "change_log": [],
  "current_init": {},
  "current_api": {},
  "current_action": {}
}
```

New v4.0 fields: `db.orm`, `services[name].language`, `services[name].hashing_library`

## Multi-agent architecture

### Claude Code
Uses `.claude/agents/` directory. Each agent file has a `description:` frontmatter that Claude reads to route tasks. The orchestrator (CLAUDE.md) spawns specialist sub-agents using the Task tool in parallel.

Sub-agents:
- `.claude/agents/nodejs-agent.md` — handles NodeJS service generation
- `.claude/agents/database-agent.md` — handles DB migrations and schema
- `.claude/agents/reactjs-agent.md` — handles React frontend generation

### Antigravity
Uses `.agents/personas/` directory. Multi-agent parallel execution block in global-orchestrator.md.

### Cursor / VS Code
No native sub-agent support — single-agent with scoped rule files.

## v4.0 features and how they work

### Password hashing (NOT encryption)
- `utilities/hashing.js` (or `.ts`) generated by `tasks/generate-hashing.task.md`
- Uses bcryptjs or argon2 (user's choice; bcryptjs is default/fast-mode)
- `generate-encryption.task.md` is for AES-256-CBC **transport encryption only** — NEVER used for passwords
- Models call `hashPassword(plain)` / `verifyPassword(plain, hash)` from hashing utility
- Scope boundary: encryption = request/response transport; hashing = password storage

### Prisma ORM (optional)
- Default is raw driver (pg / mysql2 / mongoose) — `db.orm = "none"`
- When user selects Prisma: `db.orm = "prisma"`
- `tasks/generate-prisma-schema.task.md` → `prisma/schema.prisma`
- `tasks/generate-prisma-client.task.md` → `config/prisma.js` or `.ts` (singleton)
- Models import from prisma client — never `new PrismaClient()` directly
- Fast mode defaults to orm="none" silently

### TypeScript support (NodeJS only)
- Default is JavaScript — `services[name].language = "javascript"`
- When user selects TypeScript: `services[name].language = "typescript"`
- `tasks/generate-tsconfig.task.md` → `tsconfig.json` (ES2020, strict, outDir: ./dist)
- Every `generate-*.task.md` has a Language Branch section with JS and TS variants
- package.json gets ts-node, nodemon, typescript devDeps + build/dev:ts scripts
- Fast mode defaults to language="javascript" silently

### Fast mode defaults
Set silently in `tasks/generate-fast-defaults.task.md` without asking:
- `language = "javascript"`
- `hashing_library = "bcryptjs"`
- `db.orm = "none"`

### Initialize-project workflow phases (v4.0)
1. Phase 1: ask-project-name, ask-db-type, ask-client-type
2. **Phase 1b:** ask-language-type (nodejs only)
3. Phase 2: ask-service-name (loop), ask-module-name (loop)
4. **Phase 2, step 4.5:** ask-orm-type
5. Phase 3–4: confirm + silent generation wave
6. **Phase 5:** ask-hashing-library (manual mode only; fast mode skips)
7. **Phase 5b (fast mode):** generate-fast-defaults sets all 3 defaults silently
8. Wave 1 generation: includes **generate-hashing** + **generate-tsconfig** (when TS)

## Task files added in v4.0

Previously missing (referenced in workflows but not on disk — now fixed):
- `tasks/ask-old-service-name.task.md`
- `tasks/ask-new-service-name.task.md`
- `tasks/ask-old-module-name.task.md`
- `tasks/ask-new-module-name.task.md`
- `tasks/collect-seed-data.task.md` (renamed from `ask-seed-data-input` which violated ask-* convention)

New for v4.0 features:
- `tasks/ask-hashing-library.task.md`
- `tasks/generate-hashing.task.md`
- `tasks/ask-orm-type.task.md`
- `tasks/generate-prisma-schema.task.md`
- `tasks/generate-prisma-client.task.md`
- `tasks/ask-language-type.task.md`
- `tasks/generate-tsconfig.task.md`

## Key conventions enforced by the installed agent

These are conventions that codeninja enforces in user projects it scaffolds — they should be reflected in any workflow or task files you edit here:

**NodeJS 2-layer rule:** `route.js` handles HTTP only (validation + middleware + `res.json()`). `<module>_model.js` handles DB only (parameterized queries, no `res.json()`).

**Model return shape:** `{ responsecode: 1, responsemsg: 'key', responsedata: data }` — no extra keys.

**Middleware order:** `rateLimiter → extractLanguage → validateApiKey → [auth] → decryptRequest → routeHandler`

**Route registration:** append-only to `route_manager.js` via `file_insert_after` — never rewrite the file.

**DB naming:** tables `tbl_<name>` (snake_case, plural). Columns: all lowercase snake_case, PK always `id` (BIGINT IDENTITY), timestamps `created_at`/`updated_at`.

**Encryption key:** KEY = 32 chars, IV = first 16 chars of KEY (always derived, never independent random). This is for transport only — never store passwords with AES.

**Password rule:** Passwords are HASHED (bcryptjs or argon2), never encrypted. Use `utilities/hashing.js`. Never store plain text or AES-encrypted passwords.

**ReactJS:** vanilla CSS only (`.module.css` per page + global `style.css`). No Tailwind. All API paths live in `apiHandler.js`, never in page components.

**`database/` folder:** always at repository root — never inside a service folder.

**Prisma:** When orm="prisma", `config/prisma.js` is the singleton. Models import it — never call `new PrismaClient()` directly anywhere else.

## Editing checklist

When making changes to this package (not user projects):

1. Edit canonical source: `agent/`, `commands/`, `tasks/` first
2. Replicate agent changes verbatim to:
   - `ide/claude-code/.claude/agents/<name>.md` (add description frontmatter)
   - `ide/antigravity/.agents/personas/<name>.md`
3. Port workflow changes to:
   - `ide/claude-code/.claude/commands/codeninja-<name>.md`
   - `ide/antigravity/.agents/workflows/<name>.workflow.md`
   - `ide/cursor/.cursor/rules/` (relevant .mdc files)
   - `ide/vscode/.vscode/instructions/` (relevant .instructions.md files)
4. Tasks are shared — no replication needed for task files
5. Update `package.json` version if shipping

## Docs

Design spec: `docs/superpowers/specs/2026-06-05-ide-multiagent-rebuild-design.md`
Implementation plan: `docs/superpowers/plans/2026-06-05-codeninja-v4-full-rebuild.md`
