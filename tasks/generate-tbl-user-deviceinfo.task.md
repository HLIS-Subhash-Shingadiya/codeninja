---
type: task
name: generate-tbl-user-deviceinfo
agent: database-agent
---

# File: <repo_root>/database/<db_type>/migrations/1-setup-tbl-user-deviceinfo.sql

## Path Note
This file is generated at the REPOSITORY ROOT database directory,
not inside the service folder. The full path relative to repo root is:
`database/<db_type>/migrations/1-setup-tbl-user-deviceinfo.sql`

## Purpose
Generates the default system table required by every NodeJS service.
This table stores device information and the JWT token per user per
user_type. It is the foundation of the session management system used
by common.generateSessionCode and validateToken. Always generated as
migration file number 1.

## Table Name
`tbl_user_deviceinfo`

## Columns

Follow all database-agent naming and type conventions exactly.

- `id` — bigint GENERATED ALWAYS AS IDENTITY, PRIMARY KEY
- `user_id` — BIGINT NOT NULL DEFAULT 0. Foreign key reference to the
  users table conceptually, but no hard FK constraint — services may
  have multiple user types.
- `user_type` — VARCHAR(32) NOT NULL DEFAULT ''. The user role or type
  string. Combined with user_id forms the unique session key.
- `token` — TEXT NOT NULL DEFAULT ''. The signed JWT token string.
  TEXT because JWT tokens are long.
- `version` — BIGINT NOT NULL DEFAULT 0. The current session version
  for this user/type combination. Must match the version stored in
  Redis and the version inside the JWT payload for validateToken to
  pass.
- `uuid` — VARCHAR(255) NOT NULL DEFAULT ''. Device UUID.
- `ip` — VARCHAR(45) NOT NULL DEFAULT ''. Client IP address.
  VARCHAR(45) to support IPv6.
- `os_version` — VARCHAR(64) NOT NULL DEFAULT ''. Operating system
  version string.
- `model_name` — VARCHAR(128) NOT NULL DEFAULT ''. Device model name.
- `device_type` — VARCHAR(32) NOT NULL DEFAULT ''. Platform identifier
  e.g. "ios", "android", "web".
- `device_token` — TEXT NOT NULL DEFAULT ''. FCM or APNs push
  notification token. TEXT because push tokens are long.
- `is_deleted` — BOOLEAN NOT NULL DEFAULT FALSE
- `created_at` — TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP

## Indexes

- `idx_user_deviceinfo_user_id` ON (user_id)
- `idx_user_deviceinfo_user_id_user_type` ON (user_id, user_type)
  — compound index. Most queries filter by both columns together.

## File Number
Always 1. This is always the first migration file in any NodeJS service.

## Database Type Handling
Generate SQL syntax appropriate for `context.db.type`:
- postgresql → use BIGINT GENERATED ALWAYS AS IDENTITY, TIMESTAMPTZ,
  BOOLEAN, TEXT, parameterized queries with $1 style
- mysql → use BIGINT AUTO_INCREMENT, DATETIME DEFAULT CURRENT_TIMESTAMP,
  TINYINT(1) for boolean, parameterized queries with ? style
- mongodb → generate a Mongoose schema file instead of SQL, placed in
  database/mongodb/schemas/userDeviceinfo.schema.js

## After Generation
- Update `<repo_root>/database/<db_type>/create-schema.sql` to
  include this file as the first \i entry
- Update `context.db.schema.tables` with this table's full definition
- Append to `context.db.schema.change_log`