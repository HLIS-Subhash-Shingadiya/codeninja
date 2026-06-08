This workflow runs when user invokes /codeninja:design

---
type: workflow
name: design
description: >
  Plan a feature, API contract, or database change before writing any code.
  Produces a design document and optionally updates context with the planned
  schema or routes for other agents to reference.
---

# Workflow: @design

## Goal
Think before coding. Produce a structured design plan that becomes the
contract for `@create-api`, `@initialize-project`, or manual implementation.

## Rules
- No files are generated unless user explicitly confirms
- Design output is stored in `.codeninja/agent/designs/<feature_name>.design.md`
- Approved designs update context with planned routes and schema

---

## Step-by-Step Execution

### Phase 1 — Scope
1. Run task: `ask-design-target`
   - Options: new feature, new API endpoint, database change, full module
   - Stores: `context.current_design.type`

2. Run task: `ask-feature-name`
   - Stores: `context.current_design.feature_name`

3. Run task: `ask-design-description`
   - Free text: what should this feature do?
   - Stores: `context.current_design.description`

---

### Phase 2 — Database Design (if applicable)
4. If design involves data storage:
   - Delegate to `database-agent`
   - Design table structure, column types, indexes, relationships
   - Present schema proposal to user for feedback
   - Allow user to request changes (one change at a time)

---

### Phase 3 — API Design (if applicable)
5. If design involves API endpoints:
   - Delegate to `nodejs-agent`
   - Propose: method, path, request body, response shape, auth requirement
   - Present to user for feedback

---

### Phase 4 — Output
6. Generate `.codeninja/agent/designs/<feature_name>.design.md` containing:
   - Feature summary
   - DB schema proposal (tables, columns)
   - API contracts (method, path, request, response)
   - Open questions / decisions needed

7. Ask: "Save this design and mark planned routes/schema in context? (yes/no)"
8. If yes → run task: `write-context` with operation = "design"
   Then call: context_clear_scratchpad with keys: ["current_design"]
9. Run task: `show-final-summary`
