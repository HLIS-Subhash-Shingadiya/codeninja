This command runs when user types /codeninja:audit

---
type: workflow
name: audit
description: >
  Review an existing service for code quality, security issues, naming
  consistency, missing middleware, and context alignment.
---

# Workflow: @audit

## Goal
Produce a structured audit report for a service. Identify issues by severity.
Optionally auto-fix low-risk issues.

## When to use @audit vs @sync drift detection

`@sync` drift detection: runs automatically with every @sync. Checks
structural markers only — middleware order, library consistency,
export patterns. Fast, read-only, always safe.

`@audit`: run manually when you want deep code quality analysis —
security checks, SQL injection patterns, response format consistency,
context alignment. Slower, comprehensive, covers logic not just structure.

Run @sync regularly. Run @audit before releasing a service or after
a major refactor.

---

## Step-by-Step Execution

1. Run task: `ask-target-service`

2. Delegate to relevant agent(s) based on service type.

> **Claude Code sub-agent:** At step 2: Spawn appropriate sub-agent: Task(nodejs-agent) for NodeJS services, Task(database-agent) for DB-only
> The spawned agent reads `.codeninja/tasks/generate-*.task.md` for generation standards.

3. Agent checks:

### Security Checks
- [ ] API key validation middleware applied to all routes?
- [ ] Input validation on all POST/PUT/PATCH routes?
- [ ] SQL injection prevention (parameterized queries)?
- [ ] Sensitive values only from env vars (no hardcoded keys/passwords)?
- [ ] `.env` in `.gitignore`?
- [ ] Encryption using real AES-256-CBC (not base64)?
- [ ] utilities/encryption.js is the only file importing crypto-js or cryptlib?
- [ ] res.json() is never called directly in route.js or model files?
- [ ] Validator package never imported directly in route files?
- [ ] SMTP credentials only in .env — never hardcoded in
      notification.js or template.js?
- [ ] Firebase service account file in pem/ and in .gitignore?
- [ ] GLOBALS object is frozen using Object.freeze?

### Code Quality Checks
- [ ] Controllers only call services (no DB queries in controllers)?
- [ ] Services contain business logic (no Express req/res objects)?
- [ ] Models contain only DB queries?
- [ ] Global error handler present and used?
- [ ] All routes call checkValidationRules from utilities/validator.js
      before calling model functions?
- [ ] No separate _validator.js files exist per module?
- [ ] rateLimiter is the first middleware in route_manager.js?
- [ ] extractLanguage runs before validateApiKey in route_manager.js?
- [ ] decryptRequest is the last middleware in the chain?
- [ ] No route handlers defined directly in route_manager.js?
- [ ] asyncHandler wraps every middleware in route_manager.js?
- [ ] All model functions return exactly { responsecode, responsemsg,
      responsedata } — no extra keys, no throws?
- [ ] No req/res objects in any model file?
- [ ] Passwords HASHED (not encrypted) using `utilities/hashing.js` before storage?
      Correct: `await hashPassword(plainText)` — one-way bcrypt/argon2 hash
      Wrong: `encrypt(password)` from encryption.js — reversible AES, not safe for passwords
- [ ] No direct bcrypt/argon2 imports in route.js or model files? All hashing routed through utilities/hashing.js?
- [ ] Session tokens generated only via common.generateSessionCode?
- [ ] No crypto-js or cryptlib imported directly in model files?
- [ ] No direct res.json() calls in route.js files?

### Consistency Checks
- [ ] All routes documented in `swagger_doc.json`?
- [ ] Response format consistent (success, message, data, timestamp)?
- [ ] Naming follows snake_case for DB, camelCase for JS?
- [ ] Port matches `context.services[<name>].port`?
- [ ] DB config matches `context.db`?
- [ ] All message keywords used in sendResponse calls exist in
      languages/en.js?
- [ ] All language files contain the same set of keys as en.js?
- [ ] No two services share the same port in context.services?
- [ ] All encryption keys in context.services are exactly 32 characters?
- [ ] All encryption IVs in context.services are exactly 16 characters?
- [ ] No service name in context.services conflicts with a folder name
      that already exists on disk for a different service?

### Context Alignment
- [ ] All routes present in `context.api_routes`?
- [ ] All DB tables referenced match `context.db.schema`?
- [ ] All router.use() lines in route_manager.js have a corresponding
      entry in context.services[<name>].modules?
- [ ] All context.services[<name>].modules entries have a corresponding
      router.use() line in route_manager.js?
- [ ] All paths in swagger_doc.json have a corresponding entry in
      context.api_routes?

4. Present audit report:
```
AUDIT REPORT — <service_name>
══════════════════════════════════════
🔴 CRITICAL   (must fix)
🟡 WARNING    (should fix)
🟢 INFO       (nice to have)
══════════════════════════════════════
[list findings with file + line context]
```

5. Ask: "Auto-fix critical issues? (yes/no)"
6. If yes → delegate to relevant agent for fixes → run task: `write-context`
