---
type: task
name: generate-database
agent: nodejs-agent
---

# File: config/database.js

## Purpose
Establishes and exports the database connection for the service. All
model files import this module to run queries. The implementation differs
based on `context.db.type` — one file is generated per project, not one
per database type. The agent reads the db type from context and generates
the correct implementation.

---

## ORM Branch

Read `context.db.orm` before generating anything.

**If `orm == "prisma"`:**
- Do NOT generate `config/database.js` or `config/database.ts`
- Instead: run task `generate-prisma-schema` then run task `generate-prisma-client`
- Update `.env` to use `DATABASE_URL` instead of individual DB_HOST/PORT/NAME/USER/PASS:
  - PostgreSQL: `DATABASE_URL="postgresql://<user>:<password>@<host>:<port>/<db_name>?schema=public"`
  - MySQL: `DATABASE_URL="mysql://<user>:<password>@<host>:<port>/<db_name>"`
  - MongoDB: `DATABASE_URL="mongodb+srv://<user>:<password>@<cluster>/<db_name>?retryWrites=true&w=majority"`
- Skip the rest of this task after running those two tasks.

**If `orm == "none"`:**
- Continue with raw driver generation below (existing behavior).

---

## Language Branch (raw driver path only — Prisma path already handles JS/TS in generate-prisma-client)

Read `context.current_init.language` (or `context.services[name].language`).

**TypeScript — generate `config/database.ts`:**
Same pool/connection setup as JS but with typed imports.
PostgreSQL: `import { Pool, PoolConfig } from 'pg';`
MySQL: `import mysql from 'mysql2/promise';`
MongoDB: `import mongoose from 'mongoose';`

**JavaScript — generate `config/database.js` (existing behavior — see below)**

---

## Dependencies to Import

- `../logger/logging` — imported as `log`. Used for connection error
  logging and query error logging.

Additionally, one database driver is imported based on `context.db.type`:
- If `postgresql` → import `{ Pool }` from `pg`
- If `mysql` → import `mysql2/promise` and create a pool using
  `mysql2.createPool()`
- If `mongodb` → import `mongoose`

Never import more than one driver. Only the driver matching
`context.db.type` is imported.

---

## Implementation by Database Type

---

### PostgreSQL (context.db.type == "postgresql")

**Pool creation**:
Create a `new Pool` instance with these configuration keys all read
from process.env:
- `user` from `process.env.DATABASE_USER`
- `host` from `process.env.DATABASE_HOST`
- `database` from `process.env.DATABASE_NAME`
- `password` from `process.env.DATABASE_PASSWORD`
- `port` from `process.env.DATABASE_PORT`
- `ssl` — read `process.env.NODE_ENV`. If `"production"`, set to
  `{ rejectUnauthorized: true }`. Otherwise set to `false` (disabled
  for local development). This ensures TLS certificate verification in
  production while allowing unencrypted local connections.
  Generated code: `ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: true } : false`

**Pool error handler**:
Register a listener on the pool's `error` event using `pool.on('error',
callback)`. The callback receives the error object. Inside the callback:
log at critical level with the message "Error establishing PostgreSQL
connection" and the error object. Then call `process.exit(-1)`.
This handles unexpected errors on idle clients in the pool — without
this handler, such errors would be unhandled rejections and crash the
process silently.

**logFormattedQuery(queryText, params)**:
Internal helper function. Not exported.
Purpose: reconstructs the SQL query string with parameter placeholders
replaced by their actual values, for use in error logs only. Never used
to actually execute queries — parameterized queries are always used for
execution.
Takes `queryText` (the SQL string with `$1`, `$2` placeholders) and
`params` (the values array).
Uses a regex replace on the pattern `\$(\d+)` to find each placeholder.
For each match, read the corresponding value from params at index
`(matched_number - 1)`.
Format the value:
- If null or undefined → replace with the string `NULL`
- If a string → wrap in single quotes: `'value'`
- Any other type → use the value as-is (numbers, booleans)
Returns the reconstructed query string. Used only in error log messages.

**query(text, params)**:
Async function. The primary export used by all model files.
Parameters:
- `text` — the SQL query string with `$1`, `$2` parameter placeholders
- `params` — array of values. Defaults to empty array if not provided.

Flow:
1. Call `pool.query(text, params)` inside a try/catch.
2. On success — return the result object directly. The result has
   `rows` (array of row objects) and `rowCount` (number of affected
   rows) which callers destructure as needed.
3. On error — log at error level with the message "DATABASE QUERY ERROR",
   including the formatted query from `logFormattedQuery(text, params)`
   and the error object. Then re-throw the error. Model functions are
   responsible for catching query errors.

**Export**:
```
module.exports = { query, pool }
```
`pool` is exported for use in transaction scenarios where the caller
needs to acquire a client directly and manage BEGIN/COMMIT/ROLLBACK
manually.

---

### MySQL (context.db.type == "mysql")

**Pool creation**:
Call `mysql2.createPool()` with these configuration keys all from
process.env:
- `host` from `process.env.DATABASE_HOST`
- `user` from `process.env.DATABASE_USER`
- `password` from `process.env.DATABASE_PASSWORD`
- `database` from `process.env.DATABASE_NAME`
- `port` from `process.env.DATABASE_PORT`
- `waitForConnections: true`
- `connectionLimit: 10`
- `queueLimit: 0`

**logFormattedQuery(queryText, params)**:
Same purpose as PostgreSQL version but uses `?` placeholders instead
of `$1` style. Replace each `?` in sequence with its corresponding
param value, applying the same null/string/other formatting rules.

**query(text, params)**:
Same async pattern as PostgreSQL. Call `pool.execute(text, params)`.
Returns `[rows, fields]` — destructure and return `{ rows, rowCount:
rows.length }` to give callers a consistent interface matching the
PostgreSQL result shape.
On error — same log pattern and re-throw.

**Export**:
```
module.exports = { query, pool }
```

---

### MongoDB (context.db.type == "mongodb")

**Connection**:
Call `mongoose.connect()` with the connection string constructed from
process.env values:
`mongodb://${process.env.DATABASE_USER}:${process.env.DATABASE_PASSWORD}
@${process.env.DATABASE_HOST}:${process.env.DATABASE_PORT}/
${process.env.DATABASE_NAME}`
No additional options object needed — `useNewUrlParser` and
`useUnifiedTopology` were removed in Mongoose 6 and MongoDB driver 4.
Passing them now causes deprecation warnings. Call `mongoose.connect(uri)`
with just the connection string.

Wrap in an async immediately-invoked function. On connection success —
log at info level. On error — log at critical level and call
`process.exit(-1)`.

**Export**:
```
module.exports = mongoose
```
Model files import mongoose directly and define their own schemas.
No `query` wrapper is needed for MongoDB — each model uses mongoose
model methods directly.

---

## What This File Does NOT Do

- Does not hardcode any connection values — all from process.env
- Does not define any data models or schemas — those live in
  module _model.js files
- Does not retry failed connections — process exits on critical
  connection failure
- Does not export raw connection strings — only the pool or
  connection object