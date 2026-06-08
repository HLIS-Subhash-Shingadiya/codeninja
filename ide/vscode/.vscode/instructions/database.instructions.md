---
applyTo: "**/*.sql,**/database/**,**/prisma/**"
---

# codeninja — Database Standards (v4.0)

## Naming Conventions
| Element | Rule | Example |
|---|---|---|
| Table | `tbl_` prefix, lowercase, plural | `tbl_users` |
| Column | lowercase snake_case | `user_id`, `created_at` |
| PK | `id`, bigint identity, first column | always |
| FK | `<ref_table_singular_no_tbl>_id` | `user_id` refs `tbl_users` |
| Index (per-table) | `idx_<table_no_tbl>_<cols>` | `idx_users_email` |
| Shared indexes | `111-setup-database-indexes.sql` | always last file |

## Column Types
| Use Case | PostgreSQL Type |
|---|---|
| PK | `bigint NOT NULL GENERATED ALWAYS AS IDENTITY (INCREMENT 1 START 1 MINVALUE 1 MAXVALUE 9223372036854775807 CACHE 1)` |
| FK | `BIGINT NOT NULL DEFAULT 0` |
| Email | `VARCHAR(132) NOT NULL DEFAULT ''` |
| Password/token | `TEXT NOT NULL DEFAULT ''` |
| Status | `INTEGER NOT NULL DEFAULT 0 CHECK (status IN (0, 1))` |
| Soft delete | `BOOLEAN NOT NULL DEFAULT FALSE` |
| Timestamp | `TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP` |
| Financial | `NUMERIC(18,8) NOT NULL DEFAULT 0.00000000` |
| JSON | `JSON NOT NULL DEFAULT '{}'` |

NEVER use PostgreSQL ENUM — always `VARCHAR + CHECK constraint + COMMENT ON COLUMN`.

## SQL File Content Order (strict)
1. `-- Creating tbl_name for purpose`
2. `DROP TABLE IF EXISTS public.tbl_name CASCADE;`
3. `CREATE TABLE` block (id first, timestamps last)
4. `COMMENT ON COLUMN` for every enum/flag/status column
5. Per-table `CREATE INDEX` statements
6. `ALTER TABLE ... OWNER TO <db_user>`
7. `GRANT ALL ON TABLE ... TO <db_user>`
8. Seed `INSERT` (reference/master tables only)

## Index Strategy
Always index: every FK column; (status + is_deleted) compound; created_at DESC on log tables; email + is_deleted on user tables. Most selective column first in compound indexes.

## create-schema.sql Maintenance
After every table operation: re-read the file → add/remove/reorder `\i` entries → write back.
ALTER files go immediately after their CREATE file. 111-indexes always last.

## Prisma Conventions (v4.0)
- `tbl_users` → `model Users` (strip tbl_, PascalCase) + `@@map("tbl_users")`
- `id` BIGINT IDENTITY → `id BigInt @id @default(autoincrement())`
- `created_at` → `createdAt DateTime @default(now()) @map("created_at")`
- `is_deleted` → `isDeleted Boolean @default(false) @map("is_deleted")`
- FK `user_id` → `userId BigInt @map("user_id")` + relation field
- After any model addition → `npx prisma generate`
