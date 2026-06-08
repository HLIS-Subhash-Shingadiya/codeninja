---
skill: database
scope: database-commands
loaded-for:
  - /codeninja:db:create
  - /codeninja:db:modify
  - /codeninja:db:index
  - /codeninja:db:drop
  - /codeninja:db:seed
  - /codeninja:db:sync
  - /codeninja:init (database type)
  - /codeninja:optimize (DB queries)
description: >
  All database standards: naming conventions, migration file rules, index
  strategy, column rules, SQL content order, create-schema.sql maintenance,
  and seed data rules. The database-architect persona uses this skill for
  every SQL file it generates.
---

# Skill: Database

Technical standards for every SQL file and migration in this project.
Apply without exception.

---

## Before Generating Any File

1. Call `context_read` — load `context.db` fully
2. Call `context.project_info` — use entities/features to suggest columns
3. Call `migration_next_number` MCP tool — get the next sequential number
4. NEVER invent table or column names

---

## Naming Quick Reference

| Element | Rule | Example |
|---------|------|---------|
| Table | `tbl_` prefix, lowercase, plural | `tbl_users` |
| Column | lowercase snake_case | `user_id`, `created_at` |
| PK | `id`, bigint identity, first column | always |
| FK | `<table_singular_no_prefix>_id` | `user_id` refs `tbl_users` |
| Index (per-table) | `idx_<table_no_prefix>_<cols>` | `idx_users_email` |
| Index (global) | `idx_tbl_<table>_<cols>` | `idx_tbl_users_email_is_deleted` |
| Migration (create) | `<N>-setup-tbl-<name>.sql` | `3-setup-tbl-users.sql` |
| Migration (alter) | `<N>-alter-tbl-<name>-<desc>.sql` | `12-alter-tbl-users-add-kyc.sql` |
| Migration (drop) | `<N>-drop-tbl-<name>.sql` | `13-drop-tbl-sessions.sql` |
| Shared indexes | `111-setup-database-indexes.sql` | always last, always 111 |

---

## Column Type Reference

| Use Case | PostgreSQL Type |
|----------|----------------|
| Primary key | `bigint NOT NULL GENERATED ALWAYS AS IDENTITY (INCREMENT 1 START 1 MINVALUE 1 MAXVALUE 9223372036854775807 CACHE 1)` |
| Foreign key | `BIGINT NOT NULL DEFAULT 0` |
| Names, labels | `VARCHAR(64)` to `VARCHAR(255)` |
| Short codes, symbols | `VARCHAR(8)` to `VARCHAR(32)` |
| Emails | `VARCHAR(132)` |
| Tokens, passwords | `TEXT` |
| URLs, paths | `VARCHAR(255)` |
| Timestamps | `TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP` |
| Status/flag | `INTEGER NOT NULL DEFAULT 0 CHECK (status IN (0, 1))` |
| Soft delete | `BOOLEAN NOT NULL DEFAULT FALSE` |
| Price/financial | `NUMERIC(18,8) NOT NULL DEFAULT 0.00000000` |
| Percentage | `NUMERIC(6,2) NOT NULL DEFAULT 0.00` |
| Count/integer | `BIGINT NOT NULL DEFAULT 0` |
| JSON data | `JSON NOT NULL DEFAULT '{}'` |

**NEVER use PostgreSQL ENUM** — always `VARCHAR + CHECK constraint`.

---

## Required Columns by Table Type

| Column | Every table | Entity tables | Log/event tables |
|--------|------------|---------------|-----------------|
| `id` | ✓ | ✓ | ✓ |
| `created_at` | ✓ | ✓ | ✓ |
| `status` | — | ✓ | — |
| `is_deleted` | — | ✓ (soft delete) | — |
| `updated_at` | — | ✓ (tracked edits) | — |

---

## SQL File Content Order (STRICT)

```sql
-- 1. Comment: Creating <table> for <purpose>
-- 2. DROP TABLE IF EXISTS public.<table> CASCADE;
-- 3. CREATE TABLE block (id first, timestamps last)
-- 4. COMMENT ON COLUMN for every enum/flag column
-- 5. Per-table CREATE INDEX statements
-- 6. ALTER TABLE public.<table> OWNER TO <db_user>;
-- 7. GRANT ALL ON TABLE public.<table> TO <db_user>;
-- 8. INSERT seed data (reference tables only)
```

---

## Primary Key Block (exact format)

```sql
id bigint NOT NULL GENERATED ALWAYS AS IDENTITY (INCREMENT 1 START 1 MINVALUE 1 MAXVALUE 9223372036854775807 CACHE 1),
```

Primary key constraint at END of column list:
```sql
    PRIMARY KEY (id)
```
Never declare `PRIMARY KEY` inline on the `id` column.

---

## Index Strategy

Always index:
- Every FK column (`user_id`, `bot_id`, etc.)
- `(status, is_deleted)` compound on entity tables
- `created_at DESC` on log/event tables
- `email` compound with `is_deleted` on user tables
- Any column used in WHERE or ORDER BY in business queries

Compound index — most selective column first.
Descending index — use `(<col> DESC)` when always sorted descending.

Per-table indexes go in the table file.
Cross-table / multi-service indexes go in `111-setup-database-indexes.sql`.

---

## create-schema.sql Rules

- Lives at `<repo_root>/database/<db_type>/create-schema.sql`
- Auto-generated — never edited manually
- Contains `\i <filename>` in strict numeric order
- `111-setup-database-indexes.sql` always last

After EVERY table operation — update this file:
1. `fs_read` the current file
2. Insert/remove/reorder `\i` entries
3. ALTER files immediately after CREATE for that table
4. DROP files after ALTER files for that table
5. Write back via `fs_read` + `file_insert_after` MCP tool
6. Log to `context.change_log`

---

## Query Optimisation Patterns

When asked to optimise a query (via `/codeninja:optimize`):

1. Check `context.db.schema.<table>.indexes` against WHERE/JOIN/ORDER BY columns
2. Flag seq scans → suggest `CREATE INDEX CONCURRENTLY`
3. Flag `SELECT *` → suggest explicit column list
4. Flag N+1 patterns → suggest JOIN or IN clause
5. Flag missing `LIMIT` on unbounded queries
6. Flag `RANK()` with gaps → suggest `DENSE_RANK()` for leaderboards
7. Flag `DATE(col)` in WHERE → suggest range filter to preserve index use
8. Flag duplicate rows → suggest dedup with `MIN(id) GROUP BY`
9. Suggest `work_mem = '64MB'` session-level if sort spilling to disk

Always provide: before/after query, estimated improvement, migration file if new index.

---

## New in v4.0: Prisma Schema Generation

When `context.db.orm == "prisma"`, `@db:create-table` generates BOTH:
1. SQL migration file (always — source of truth)
2. Prisma model block appended to `prisma/schema.prisma`

### SQL table → Prisma model mapping:
- `tbl_users` → `model Users` (strip `tbl_`, PascalCase)
- `id` BIGINT IDENTITY → `id BigInt @id @default(autoincrement())`
- `created_at TIMESTAMPTZ` → `createdAt DateTime @default(now()) @map("created_at")`
- `is_deleted BOOLEAN` → `isDeleted Boolean @default(false) @map("is_deleted")`
- FK `user_id BIGINT` → `userId BigInt @map("user_id")` + relation field
- Always add `@@map("tbl_users")` at end of model block

After appending model → tell user: `npx prisma generate`

## Context Delta Output Format

Return this structure to the orchestrator after every table operation:

```json
{
  "action": "table_created|column_added|column_renamed|table_dropped",
  "table": "tbl_users",
  "columns": ["id", "email", "status", "created_at"],
  "indexes": ["idx_users_email"],
  "file": "database/postgresql/migrations/3-setup-tbl-users.sql"
}
```
