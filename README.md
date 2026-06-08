# codeninja

[![npm version](https://img.shields.io/npm/v/codeninja)](https://www.npmjs.com/package/codeninja)
[![npm downloads](https://img.shields.io/npm/dm/codeninja)](https://www.npmjs.com/package/codeninja)
[![License](https://img.shields.io/npm/l/codeninja)](https://www.npmjs.com/package/codeninja)
[![Node.js](https://img.shields.io/node/v/codeninja)](https://www.npmjs.com/package/codeninja)

AI agent scaffolding system for Node.js, React, and PostgreSQL projects.

**v4.0** — Multi-agent architecture with true parallel sub-agents. Full Claude Code support, TypeScript scaffolding, Prisma ORM, and bcrypt/argon2 password hashing. IDE-aware installer for Claude Code, Antigravity, Cursor, and VS Code.

---

## What is new in v4.0

- **Multi-agent architecture** — True parallel sub-agents in Claude Code and Antigravity. Orchestrator spawns `nodejs-agent` and `database-agent` simultaneously during `/codeninja:init`
- **Claude Code support** — Full `.claude/` integration: `CLAUDE.md` orchestrator, 20 slash commands, 3 dedicated sub-agents
- **TypeScript support** — NodeJS services can now be scaffolded in TypeScript. All generated files support both JS and TS
- **Prisma ORM** — Optional Prisma support for PostgreSQL, MySQL, and MongoDB alongside the existing raw driver path
- **Password hashing** — Replaced reversible AES encryption of passwords with bcrypt/argon2 hashing via `utilities/hashing.js`
- **5 missing task files** — Fixed workflow references to previously missing tasks

---

## Install

```bash
npx codeninja init
```

Auto-detects your IDE. Force a specific one with `--ide`:

```bash
npx codeninja init --ide=claude-code   # Claude Code
npx codeninja init --ide=antigravity   # Google Antigravity IDE
npx codeninja init --ide=cursor        # Cursor
npx codeninja init --ide=vscode        # VS Code + GitHub Copilot
npx codeninja init --ide=all           # All four
```

---

## What gets installed

### Core (all IDEs)

```
.codeninja/
├── agent/          ← Agent personas (global, nodejs, reactjs, database)
├── commands/       ← Workflow files (one per slash command)
├── tasks/          ← Atomic task files referenced by workflows
├── context/        ← context.json (project memory, gitignored)
└── mcp-server.js   ← MCP server (context_read, context_write, tools)
```

### Antigravity IDE

```
.agents/
├── rules/
│   └── codeninja-persona.md     ← Senior architect persona (auto-loaded)
├── skills/
│   └── codeninja/
│       └── SKILL.md             ← Technical standards (auto-loaded)
└── workflows/
    └── codeninja-*.md           ← One file per /codeninja:* slash command
```

### Cursor

```
.cursor/
├── rules/
│   └── codeninja.mdc            ← Project rules (auto-loaded for all files)
└── mcp.json                     ← MCP server config
```

### VS Code / GitHub Copilot

```
.github/
└── copilot-instructions.md      ← Copilot context (auto-loaded in Agent Mode)
.vscode/
└── mcp.json                     ← MCP server config (uses workspaceFolder)
```

---

## Available commands

### Project and service

| Command | Description |
|---|---|
| `/codeninja:init` | Bootstrap a new Node.js service, React app, or database |
| `/codeninja:api` | Add a new API endpoint (full 5-step SOP) |
| `/codeninja:design` | Plan a feature before coding |
| `/codeninja:audit` | Security and quality review |
| `/codeninja:test` | Generate Jest + Supertest tests |
| `/codeninja:refactor` | Rename with full context tracking |
| `/codeninja:sync` | Scan repo and rebuild context |

### Code intelligence

| Command | Description |
|---|---|
| `/codeninja:explain` | Explain any file, function, or pattern with full context |
| `/codeninja:review` | Code review — severity-ranked findings with exact fixes |
| `/codeninja:debug` | Diagnose a bug by tracing the actual code path |
| `/codeninja:optimize` | Find performance bottlenecks with concrete fixes and impact |

### Database

| Command | Description |
|---|---|
| `/codeninja:db:create` | Design and generate a new table with migration |
| `/codeninja:db:modify` | Add, rename, or drop a column |
| `/codeninja:db:index` | Add a new index |
| `/codeninja:db:drop` | Drop a table with migration file |
| `/codeninja:db:seed` | Add seed data |
| `/codeninja:db:sync` | Rebuild DB schema in context |

### React

| Command | Description |
|---|---|
| `@modularize` | Extract layout blocks into reusable components |
| `@validate-page` | Add client-side form validation |
| `@integrate-api` | Wire forms to API handler functions |

---

## Architecture: 5-Step SOP

Every new API endpoint follows this order, enforced by the agent:

1. **ROUTING** — register in `route_manager.js` (append only, never rewrite)
2. **VALIDATION** — validatorjs schema in `route.js`
3. **CONTROLLER** — model call + error boundary in `route.js`
4. **MODEL** — parameterized SQL in `_model.js` via shared pg pool
5. **LOCALIZE** — all strings in `languages/en.js`, never hardcoded

---

## Claude Desktop (manual setup)

Add to your Claude Desktop config:

- macOS: `~/Library/Application Support/Claude/claude_desktop_config.json`
- Windows: `%APPDATA%\Claude\claude_desktop_config.json`
- Linux: `~/.config/claude/claude_desktop_config.json`

```json
{
  "mcpServers": {
    "codeninja": {
      "command": "node",
      "args": ["/absolute/path/to/your/project/.codeninja/mcp-server.js"]
    }
  }
}
```

---

## Requirements

- Node.js 18+
- npm

---

## What is new in v3.0

- **IDE-aware installer** — detects Antigravity, Cursor, or VS Code automatically
- **Antigravity slash commands** — full `.agents/` structure with `/codeninja:*` commands
- **Cursor rules** — `.cursor/rules/codeninja.mdc` auto-loaded for every file
- **VS Code Copilot** — `.github/copilot-instructions.md` for Agent Mode
- **4 new commands** — `explain`, `review`, `debug`, `optimize`
- **`--ide` flag** — force any IDE or install for all three with `--ide=all`
