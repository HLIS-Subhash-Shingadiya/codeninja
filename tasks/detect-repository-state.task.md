---
type: task
name: detect-repository-state
---

## Purpose
Inspects the repository to establish baseline state. Designed to be
fast on repeat activations by checking context_version before doing
any filesystem scanning.

---

## Step 0 — Check context directory exists

Check if `.codeninja/context/` directory exists on disk.
If it does not exist → create it now.
This ensures write-context never fails due to a missing directory,
even on the very first run before any context has been written.

## Step 1 — Check context.json first

Attempt to read `.codeninja/context/context.json`.

If the file does not exist:
  This is a fresh repository — must do full scan.
  Set: `context.has_context_file = false`
  Proceed to Step 2 (full scan).

If the file exists:
  Read `context_version` and `last_command_at` from it.
  Set: `context.has_context_file = true`

  Check `last_command_at`:
  - If less than 60 seconds ago → the agent just ran a command.
    The repository state has not changed externally.
    Skip filesystem scan entirely.
    Set all repository_state values from context directly:
      `context.repository_state = "existing"`
      `context.detected_services = [keys from context.services]`
      `context.detected_db = (context.db.type != "")`
    Return immediately. Do not scan filesystem.

  - If more than 60 seconds ago → enough time has passed that the
    developer may have made changes manually.
    Proceed to Step 2 (full scan).

---

## Step 2 — Full Filesystem Scan

Only runs on first activation or when time threshold exceeded.

Check for:
- Any folders with `package.json` or `app.js`
- Any `database/` folder
- Any `src/main.jsx` or `src/index.jsx` (React apps)

Set context values:
- `context.repository_state` = "empty" | "existing"
- `context.detected_services` = [] (list of folder names that look
  like services — folders containing app.js or package.json)
- `context.detected_db` = true | false (database/ folder exists)

---

## Step 3 — External Modification Check

If `has_context_file` is true AND full scan ran:
  Compare `context.detected_services` from scan against
  `Object.keys(context.services)` from context.json.

  If they differ:
    Inform user:
    "⚠ Repository has changed since last agent run.
    Services on disk: [detected_services list]
    Services in context: [context.services keys]
    Consider running @sync to bring context up to date."

---

## Step 4 — Missing Context Warning

If `has_context_file` is false AND `repository_state` is "existing":
  Inform user:
  "Repository has files but no context.json found.
  Run @sync to build context from existing code."

---

## Return

Return: `repository_state`