This command runs when user types /codeninja:test

---
type: workflow
name: test
description: >
  Generate or run Jest + Supertest tests for a module in an existing NodeJS service.
---

# Workflow: @test

## Goal
Generate a complete test file for an existing API module, covering happy path,
validation errors, auth failures, and edge cases.

---

## Step-by-Step Execution

1. Run task: `ask-target-service`
2. Run task: `ask-module-name` (list available modules from context)
3. Run task: `ask-test-type`
   - Options: generate new tests, run existing tests
   - Stores: `context.current_test.type`

4. If `generate`:
   - Read module's `route.js`, `_validator.js`, `_service.js` from disk
   - Read `context.api_routes` for this module
   - Delegate to `nodejs-agent` → generate `tests/v1/<Module>.test.js`
   - Test file covers:
     - 200 happy path for each endpoint
     - 400 validation failures
     - 401 missing/invalid API key
     - 404 not found (where applicable)
     - 500 simulated service error

> **Claude Code sub-agent:** At step 4 generate: Spawn sub-agent: Task(nodejs-agent)
> The spawned agent reads `.codeninja/tasks/generate-*.task.md` for generation standards.

5. If `run`:
   - Execute: `npm test` inside service directory
   - Parse results and display pass/fail summary

6. Run task: `write-context` → update `context.services[<n>].tests`
7. Run task: `show-final-summary`
