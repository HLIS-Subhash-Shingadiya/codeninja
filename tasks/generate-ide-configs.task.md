---
type: task
name: generate-ide-configs
---

# Task: Generate IDE Configuration Files

## Purpose
Confirms IDE configuration status when @initialize-project runs.

All IDE config files are written automatically during `codeninja init`
(the npm install step), NOT during this task. This task exists only to
surface the confirmation to the user so they know their IDE is connected.

If for any reason the config files are missing (e.g. the developer
copied .codeninja manually without running init), this task re-creates them.

---

## When to Run

Called from `initialize-project.workflow.md` at step 23b.
Only runs on the FIRST @initialize-project in this repo.

---

## What to Check and Report

### File 1 — .vscode/mcp.json
Check if `.vscode/mcp.json` exists.
- If YES → report ✓ already configured
- If NO  → create it:

```json
{
  "servers": {
    "codeninja": {
      "type": "stdio",
      "command": "node",
      "args": ["${workspaceFolder}/.codeninja/mcp-server.js"]
    }
  }
}
```

Note: VS Code uses `"servers"` not `"mcpServers"`.
Note: `${workspaceFolder}` is a VS Code variable — write it literally.

---

### File 2 — .cursor/mcp.json
Check if `.cursor/mcp.json` exists.
- If YES → report ✓ already configured
- If NO  → create it:

```json
{
  "mcpServers": {
    "codeninja": {
      "command": "node",
      "args": [".codeninja/mcp-server.js"]
    }
  }
}
```

---

### File 3 — Antigravity (~/.gemini/antigravity/mcp_config.json)
Antigravity uses a GLOBAL config file outside the project.
Check if the codeninja entry exists in it.
- If YES → report ✓ already configured
- If NO  → inform the user it should have been written by `codeninja init`
  and show them the manual fallback:

```
─── Antigravity (manual fallback) ───────────────────────
Config file: ~/.gemini/antigravity/mcp_config.json
             (Windows: %USERPROFILE%\.gemini\antigravity\mcp_config.json)

Add inside "mcpServers":

  "codeninja": {
    "command": "node",
    "args": ["/ABSOLUTE/PATH/TO/PROJECT/.codeninja/mcp-server.js"]
  }

Then go to Antigravity → ... → MCP Servers → Manage MCP Servers → Refresh.
─────────────────────────────────────────────────────────
```

---

### Claude Desktop — Print Only
Claude Desktop config lives outside the project.
Always print this reminder block regardless of whether it was already set up.

```
─── Claude Desktop (manual step — one time only) ──────
Config file:
  macOS:   ~/Library/Application Support/Claude/claude_desktop_config.json
  Windows: %APPDATA%\Claude\claude_desktop_config.json
  Linux:   ~/.config/claude/claude_desktop_config.json

Add inside "mcpServers":

  "codeninja": {
    "command": "node",
    "args": ["/ABSOLUTE/PATH/TO/PROJECT/.codeninja/mcp-server.js"]
  }

Save and restart Claude Desktop.
─────────────────────────────────────────────────────────
```
