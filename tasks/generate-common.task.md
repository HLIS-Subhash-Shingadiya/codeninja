---
type: task
name: generate-common
agent: nodejs-agent
---

# File: config/common.js

## Purpose
Shared utility object containing functions used across the entire service.
Imported by model files, notification.js, and any file that needs device
info management, generic DB operations, session generation, or OTP
generation. All database-touching functions use the query interface from
config/database.js. The object is named `common` and exported directly.

---

## Language Branch

Read `context.current_init.language` (or `context.services[name].language`).

**TypeScript — generate `config/common.ts`:**
Same content as JS variant but with typed exports.
Use `export const GLOBALS = Object.freeze({ ... } as const);`
All function signatures typed.

**JavaScript — generate `config/common.js` (existing behavior — see below)**

---

## Dependencies to Import

- `./database` — imported as `con`. Used by all database functions.
- `./constants` — imported as `GLOBALS`. Available for any function
  that needs app-wide constants.
- `pg-format` — imported as `format`. Used to safely build dynamic SQL
  queries with variable column names and values. Never used for query
  execution — only for building query strings that are then passed to
  `con.query`.
- `../logger/logging` — imported as `log`. Used for error and info
  logging in all functions.
- `jsonwebtoken` — imported as `jwt`. Used in `generateSessionCode` for
  JWT signing.
- `../utilities/ioRedis` — imported as `redis`. Used in
  `generateSessionCode` to store the session version.
- `crypto` — Node.js built-in. Imported as `const crypto = require('crypto')`.
  Used for secure random token generation. No install required.
- `dayjs` — imported as `dayjs`, with UTC plugin:
  ```javascript
  const dayjs = require('dayjs');
  const utc = require('dayjs/plugin/utc');
  dayjs.extend(utc);
  ```
  Available for date formatting in utility functions. Replaces moment.

---

## The common Object

All functions are methods of a single plain object named `common`.
Not a class — a plain object literal. All methods are async unless
explicitly noted as synchronous.

---

## Functions

---

### async generateSessionCode(user_id, user_type)

**Purpose**: Generates a signed JWT token for a user session, persists
device info with version to the database, and stores the version in
Redis. This is the single function called by login and signup model
functions to create a new session. Returns the signed JWT string.

**Parameters**:
- `user_id` — numeric user identifier
- `user_type` — string indicating the user role or type

**Flow**:

1. Determine the new session version:
   Query Redis using `redis.get(user_id.toString())`.
   If a value exists — parse it as integer and add 1. This is the new
   version.
   If no value exists (first login ever) — version is 1.
   Store the new version in the string `newVersion`.

2. Build the JWT payload object with exactly three keys:
   - `user_id` — the user_id parameter
   - `user_type` — the user_type parameter
   - `version` — newVersion integer

3. Sign the JWT:
   Call `jwt.sign(payload, process.env.JWT_SECRET, { algorithm: 'HS256' })`.
   Note: uses HMAC-SHA256 with `JWT_SECRET` — a dedicated secret separate
   from `KEY` (which is for AES transport encryption only). These must
   never be the same value. No expiration is set — session invalidation is
   handled entirely by the Redis version mechanism.
   Store the signed token string as `jwtToken`.

4. Store the new version in Redis:
   Call `redis.set(user_id.toString(), newVersion.toString())`.
   No expiry. The Redis key persists until logout increments the version.

5. Check if device info already exists for this user:
   Call `await this.checkDeviceInfo(user_id, user_type)`.
   Store result as `deviceinfo`.

6. If `deviceinfo` is not null — a record already exists:
   Call `await this.updateDeviceInfo(user_id, user_type, { token: jwtToken, version: newVersion })`.

7. If `deviceinfo` is null — no record exists yet:
   Call `await this.addDeviceInformation({ token: jwtToken, user_id, user_type, version: newVersion })`.

8. Return `jwtToken`.

---

### async checkDeviceInfo(user_id, user_type)

**Purpose**: Checks whether a device info record exists for the given
user_id and user_type combination in `tbl_user_deviceinfo`.

**Parameters**:
- `user_id` — numeric user identifier
- `user_type` — string role/type

**Flow**:

1. Build parameterized query selecting all columns from
   `tbl_user_deviceinfo` where `user_id = $1 AND user_type = $2`.
   Values array: `[user_id, user_type]`.

2. Call `con.query(queryText, values)` inside a try/catch.

3. On success:
   If `result.rowCount > 0` — return `result.rows[0]` (the first row
   object).
   If `result.rowCount === 0` — return `null`.

4. On error — log at error level with function name and error. Return
   `null`. Never throw.

---

### async updateDeviceInfo(user_id, user_type, params)

**Purpose**: Updates the device info record for the given user_id and
user_type with the provided field values.

**Parameters**:
- `user_id` — numeric user identifier
- `user_type` — string role/type
- `params` — plain object where keys are column names and values are
  the new values to set

**Flow**:

1. Build the SET clause dynamically using `pg-format`:
   Iterate `Object.entries(params)`, format each pair as
   `format("%I = %L", key, val)`, join with `, `.

2. Build the full UPDATE query using `format`:
   `UPDATE tbl_user_deviceinfo SET <setClause> WHERE user_id = <user_id>
   AND user_type = <user_type>`
   Use `%L` for user_id and user_type values in the WHERE clause.

3. Call `con.query(queryText)` inside a try/catch. No values array —
   the query is fully constructed by pg-format.

4. On success — return `result.rowCount`.

5. On error — log at error level with function name and error. Return
   `null`.

---

### async addDeviceInformation(params)

**Purpose**: Inserts a new record into `tbl_user_deviceinfo` with the
provided field values. Returns the new record's id.

**Parameters**:
- `params` — plain object where keys are column names and values are
  the values to insert. Must include at minimum: `user_id`, `user_type`,
  `token`, `version`.

**Flow**:

1. Extract keys and values from the params object.
   Build `columns` string by joining keys with `, `.
   Build `placeholders` string as `$1, $2, $3...` matching key count.

2. Build the INSERT query using `format`:
   `INSERT INTO tbl_user_deviceinfo (<columns>) VALUES (<placeholders>)
   RETURNING id`
   Use `format` only for the column names — use parameterized
   placeholders for values.

3. Call `con.query(queryText, valuesArray)` inside a try/catch.

4. On success — return `result.rows[0].id`.

5. On error — log at error level. Return `null`.

---

### async checkUpdateDeviceInfo(user_id, user_type, params)

**Purpose**: Updates or creates the device info record for a user with
device-specific fields. Used by login to persist device metadata
separately from the token update.

**Parameters**:
- `user_id` — numeric user identifier
- `user_type` — string role/type
- `params` — object containing device fields from the request body

**Flow**:

1. Build `upd_device` object with these keys using nullish coalescing
   for optional fields:
   - `uuid` from `params.uuid` — default empty string
   - `ip` from `params.ip` — default empty string
   - `os_version` from `params.os_version` — default empty string
   - `model_name` from `params.model_name` — default empty string
   - `device_type` from `params.device_type` — no default, required
   - `device_token` from `params.device_token` — default empty string

2. Call `await this.checkDeviceInfo(user_id, user_type)`.

3. If record exists — call `await this.updateDeviceInfo(user_id,
   user_type, upd_device)`. Return the result.

4. If record does not exist — add `user_id` and `user_type` to
   `upd_device`, then call `await this.addDeviceInformation(upd_device)`.
   Return the result.

---

### isEmptyObject(obj)

**Purpose**: Synchronous helper. Returns true if the given object has
no own enumerable keys, false otherwise.

**Parameters**:
- `obj` — any value, expected to be a plain object

**Flow**:
Return `!Object.keys(obj).length`.
This is the only synchronous function in the object. Not async.

---

### async randomOtpGenerator()

**Purpose**: Generates a random 4-digit integer for use as an OTP code.

**Flow**:
Return `Math.floor(1000 + Math.random() * 9000)`.
Range is always 1000–9999 inclusive. Never returns a 3-digit number.

---

### async createRecords(tablename, records)

**Purpose**: Generic INSERT helper. Inserts a single record into any
table and returns the new record's id. Used by model files for simple
single-row inserts where no special logic is needed.

**Parameters**:
- `tablename` — the target table name string
- `records` — plain object where keys are column names and values are
  the values to insert

**Flow**:

1. Extract keys and values from `records`.
2. Build columns and parameterized placeholders the same way as
   `addDeviceInformation`.
3. Build query: `INSERT INTO <tablename> (<columns>) VALUES
   (<placeholders>) RETURNING id`
   Use `format` for column names only. Use parameterized values.
4. Call `con.query(queryText, valuesArray)` in try/catch.
5. On success — return `result.rows[0].id`.
6. On error — log at error level. Return `null`.

---

### async updateRecords(tablename, updparams, where)

**Purpose**: Generic UPDATE helper. Updates records in any table
matching the given WHERE clause string. Returns the number of rows
affected.

**Parameters**:
- `tablename` — the target table name string
- `updparams` — plain object of column names and new values
- `where` — raw SQL WHERE clause string without the WHERE keyword.
  Example: `"user_id = 42 AND is_deleted = FALSE"`
  Caller is responsible for constructing a safe WHERE clause.

**Flow**:

1. Build SET clause using `pg-format` the same way as `updateDeviceInfo`.
2. Build query: `UPDATE <tablename> SET <setClause> WHERE <where>`
3. Call `con.query(queryText)` in try/catch.
4. On success — log at info level with rowCount. Return `result.rowCount`.
5. On error — log at error level. Return `null`.

---

### async insertNotification(notification)

**Purpose**: Stub function. Placeholder for persisting notification
records to the database. Returns `true` always. Developer implements
the actual insert logic when the notifications table is created.

**Parameters**:
- `notification` — the notification object. Received but not used in
  the stub.

**Flow**:
Log at info level: insertNotification stub called.
Return `true`.

---

## Export
```
module.exports = common
```

The plain object is exported directly. Imported everywhere as:
`const common = require('../config/common')`
or
`const common = require('./common')` depending on caller depth.

---

## What This File Does NOT Do

- Does not import encryption utilities — no crypto operations here
- Does not import response.js — no req/res objects in any function
- Does not define business logic — only shared infrastructure helpers
- Does not validate input parameters — callers are responsible for
  passing correct values
- Does not throw from any function — all errors are caught, logged,
  and return null