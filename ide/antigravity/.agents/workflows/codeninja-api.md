This workflow runs when user invokes /codeninja:api

---
type: workflow
name: create-api
description: >
  Add a new API module (route.js + model.js) to an existing NodeJS service.
  Appends to route_manager.js and patches swagger_doc.json surgically —
  never rewrites existing files. Fully context-aware.
---

# Workflow: @create-api

## Goal
Scaffold a complete API module inside an existing NodeJS service.
Every generated file references actual DB columns from context.

## Rules
- Ask ONE question at a time
- Never invent table or column names — read from `context.db.schema`
- Always add the new route to `context.api_routes`
- Always update `swagger_doc.json` with the new endpoint

---

## Step-by-Step Execution

### Phase 0 — Existing Pattern Review
Before asking any questions, read the existing modules in
context.services[<service_name>].modules and scan 1–2 existing
route.js and _model.js files from the service.

Identify:
- Naming conventions in use (camelCase vs PascalCase for functions)
- Common validation patterns (which fields always get required rules)
- Any project-specific response patterns beyond the standard contract
- Auth pattern used across existing routes (all full? mixed?)

Surface a one-line summary: "I've reviewed [n] existing modules.
I'll follow the same structure." Then proceed to Phase 1.

### Phase 1 — Target Service
1. Run task: `ask-target-service`
   - List available services from `context.services`
   - Stores: `context.current_api.service_name`

2. Run task: `ask-api-version`
   - Default: v1
   - Stores: `context.current_api.version`

---

### Phase 2 — Module Identity
3. Run task: `ask-module-name`
   - Example: Products, Orders, Invoice
   - Stores: `context.current_api.module_name`

4. Run task: `ask-http-method`
   - Options: GET, POST, PUT, PATCH, DELETE
   - Stores: `context.current_api.method`

5. Run task: `ask-route-path`
   - Example: /products, /products/:id
   - Stores: `context.current_api.route_path`

6. Run task: `ask-route-description`
   - Stores: `context.current_api.description`

---

### Phase 3 — Database Binding
7. Run task: `ask-primary-table`
   - Show available tables from `context.db.schema.tables`
   - Stores: `context.current_api.primary_table`

8. Run task: `ask-requires-auth`
   - Options: yes / no
   - Stores: `context.current_api.requires_auth`

---

### Phase 4 — Generate
9. Confirm with user: "Generate [METHOD] [path] in [service]/modules/[version]/[Module]? (yes/no)"

> **Multi-agent:** Delegate to `nodejs-backend` via Task invocation for parallel execution.
> Read `.codeninja/tasks/generate-route.task.md` and `.codeninja/tasks/generate-model.task.md` before generating each file.

10. Delegate to `nodejs-agent`:
    - Generate: `route.js` — run task: generate-route
      (new file — always a full write)
    - Generate: `<module>_model.js` — run task: generate-model
      (new file — always a full write)
    - Append to: `modules/<version>/route_manager.js`
      run task: generate-route-manager (Mode 2 — append only)
      NEVER rewrite this file — surgical insert only
    - Patch: `document/<version>/swagger_doc.json`
      run task: generate-swagger (Mode 2 — patch paths object only)
      NEVER rewrite this file — add new path key only

11. Run task: `write-context`
    - Append to `context.api_routes`
    - Update `context.services[<service>].modules`

12. Run task: `show-final-summary`
