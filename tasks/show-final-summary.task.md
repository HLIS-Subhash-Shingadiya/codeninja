---
type: task
name: show-final-summary
---

Read `context` and the list of files generated in the current operation.

Display a summary in this format:

```
┌─────────────────────────────────────────────┐
│              OPERATION COMPLETE              │
└─────────────────────────────────────────────┘

Read `context.last_command` to determine what to show:

If last_command is a @db:* command or @sync:
  Show only:
    Context updated:
      .codeninja/context/context.json ✓
  Skip all service startup / URL / endpoint lines.

If last_command involves a service (initialize-project, create-api, test, audit):
  Show full service block:
    To start the service:
      cd [service_name]
      cp .env.example .env
      (fill in your values in .env before running npm start)
      npm install
      npm start
    Service will run at: ...
    API base path: ...
    Demo endpoint: ...
    Context updated: ...

Service will run at:
  http://localhost:[port]

API base path:
  http://localhost:[port]/v1

Demo endpoint:
  [METHOD] http://localhost:[port]/v1/[first_route_path]

Context updated:
  .codeninja/context/context.json ✓
```

If the operation was @initialize-project (any project_type):
  Show IDE config confirmation block:
  ─────────────────────────────────────────
  IDE configuration:
    .vscode/mcp.json                    ✓  (VS Code — auto-connected)
    .cursor/mcp.json                    ✓  (Cursor — auto-connected)
    ~/.gemini/antigravity/mcp_config    ✓  (Antigravity — auto-configured)
    Claude Desktop                      →  see snippet printed above (manual step)

  VS Code / Cursor: reopen this project to activate.
  Antigravity: go to ... → MCP Servers → Manage MCP Servers → Refresh.
  ─────────────────────────────────────────

If the operation was @initialize-project and project_type == nodejs:
  Show Redis setup instructions:
  ─────────────────────────────────────────
  Redis setup (run before starting the service):

  macOS:   brew install redis && brew services start redis
  Linux:   sudo apt install redis-server && sudo systemctl start redis
  Windows: winget install Redis.Redis && redis-server
  Verify:  redis-cli ping   (expected: PONG)
  ─────────────────────────────────────────

If the operation was @initialize-project and project_type == reactjs:
  Show frontend startup instructions:
  ─────────────────────────────────────────
  To start the frontend:
    cd [service_name]
    cp .env.example .env
    npm install
    npm start

  App will run at: http://localhost:3000
  Make sure your linked backend ([linked_service]) is also running.
  ─────────────────────────────────────────

If the operation was @sync, show the sync report instead:
```
@sync complete
─────────────────────────────────────────
Services synced    : [n]
Routes discovered  : [n] ([x] new)
DB tables synced   : [n] ([x] new)
Context gaps filled: [n]
Unchanged          : [n]
─────────────────────────────────────────
Drift Analysis     : [✓ Clean / ⚠ [n] files with drift]
─────────────────────────────────────────
[Drift details shown below if any found]
```

After displaying the summary, ask exactly this question:

"What would you like to do next?"

Present options relevant to what was just done:
- If @initialize-project → offer @create-api, @design, @sync
- If @create-api → offer @create-api again, @test, @audit
- If @sync → offer @create-api, @design, @audit