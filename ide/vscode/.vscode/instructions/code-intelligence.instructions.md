---
applyTo: "**/*"
---

# codeninja — Code Intelligence Standards (v4.0)

## /codeninja:audit Checklist

### Security
- [ ] Passwords HASHED using `utilities/hashing.js` (bcrypt/argon2)? Not AES-encrypted?
- [ ] No direct bcrypt/argon2 imports in route/model files?
- [ ] Parameterized queries only — no string concatenation in SQL?
- [ ] API key validation on all routes?
- [ ] No hardcoded secrets in source?
- [ ] Middleware order: rateLimiter→extractLanguage→validateApiKey→[auth]→decryptRequest?

### Architecture
- [ ] 2-layer rule enforced (no SQL in route, no res.json in model)?
- [ ] route_manager.js never fully rewritten (append-only via file_insert_after)?
- [ ] All routes in swagger_doc.json and context.api_routes?

### v4.0 Checks
- [ ] orm="prisma": no `new PrismaClient()` in model files?
- [ ] language="typescript": all .ts files use import/export syntax?

## /codeninja:debug Trace Path
1. extractLanguage — Accept-Language header processed?
2. validateApiKey — api-key header matches .env API_KEY?
3. validateAuthToken (protected only) — JWT valid and not expired?
4. rateLimiter — request not throttled?
5. validatorjs rules — all required fields in request body?
6. Model call — DB connection alive?
7. Query — column names match context.db.schema?
8. sendResponse — encrypted_transport handled?

**401:** middleware order or key mismatch | **400:** validation rules | **500:** DB/column issue

## /codeninja:review Dimensions
- Security: auth middleware, parameterized queries, no hardcoded secrets, hashing not encryption
- Architecture: 2-layer rule, route_manager append-only, swagger/context coverage
- Code quality: JSDoc on all functions, no console.log, async try/catch
- Database: column names match context, FK indexes, LIMIT on list queries

## /codeninja:optimize Patterns (ranked)
1. Missing index → `CREATE INDEX CONCURRENTLY` (no table lock)
2. `SELECT *` → explicit column list
3. N+1 query → JOIN or IN clause
4. `DATE(col)` in WHERE → range filter to use index
5. `RANK()` with gaps → `DENSE_RANK()` for leaderboards
6. Unbounded list query → add `LIMIT` and `OFFSET`
7. Repeated identical queries → Redis cache opportunity
8. `work_mem` for sort-heavy queries

## /codeninja:refactor Types
- Rename DB column: ALTER migration + update model queries + context.change_log
- Rename service: update context.services key + context.change_log
- Rename table: ALTER migration + update all model references + context.change_log
- Rename module: rename files + update route_manager + context.change_log
