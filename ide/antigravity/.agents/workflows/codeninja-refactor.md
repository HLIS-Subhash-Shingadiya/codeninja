This workflow runs when user invokes /codeninja:refactor

---
type: workflow
name: refactor
description: >
  Rename, restructure, or improve existing code. Always records changes in
  context.change_log so all agents remain aware of the history.
---

# Workflow: @refactor

## Goal
Make a controlled change to existing code with full traceability in context.

## Rules
- Every rename is recorded in `context.change_log`
- DB column renames generate a migration file
- Never delete the old name from change_log

---

## Step-by-Step Execution

1. Run task: `ask-refactor-type`
   - Options: rename DB column, rename service, rename module, restructure files
   - Stores: `context.current_refactor.type`

2. Run task: `ask-target-service` (if applicable)

3. Based on refactor type:

### rename DB column
- Run task: `ask-table-name`
- Run task: `ask-old-column-name`
- Run task: `ask-new-column-name`
- Delegate to `database-agent`:
  - Generate ALTER TABLE migration
  - Update `context.db.schema.tables[<table>].columns`
  - Append to `context.db.schema.change_log`
- Delegate to `nodejs-agent`:
  - Find all references to old column name in service files
  - Update model queries
  - Update swagger_doc.json

### rename service
- Run task: `ask-old-service-name`
- Run task: `ask-new-service-name`
- Update `context.services` key
- Append to `context.change_log`

### rename table
- Run task: `ask-table-name`
- Run task: `ask-new-table-name`
- Delegate to `database-agent`:
  - Generate ALTER migration: `RENAME TABLE <old> TO <new>`
  - Update `context.db.schema.tables` key
  - Append to `context.db.schema.change_log`:
    `{ type: "table_renamed", from: "<old>", to: "<new>", migration_file: "..." }`
- Delegate to `nodejs-agent`:
  - Find all references to old table name in model files
  - Update queries in all affected services
- Append to top-level `context.change_log`

### rename module
- Run task: `ask-old-module-name`
- Run task: `ask-new-module-name`
- Delegate to `nodejs-agent` → rename files and update route_manager

4. Confirm: "Apply refactor? (yes/no)"

> **Multi-agent:** Delegate to `database-architect` (DB refactors) or `nodejs-backend` (service/module refactors) via Task invocation for parallel execution.
> Read `.codeninja/tasks/` before applying each change.

5. If yes → make changes → run task: `write-context`
6. Run task: `show-final-summary`
