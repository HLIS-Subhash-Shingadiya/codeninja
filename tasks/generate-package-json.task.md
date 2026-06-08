---
type: task
name: generate-package-json
agent: nodejs-agent
---

# File: package.json

## Purpose
Defines the Node.js project metadata and all dependencies for the
service. Generated once during `@initialize-project`. The agent reads
context to populate the correct name, version, description, and author,
and includes exactly the packages used across all generated files —
no more, no less. After generation the agent outputs the install command.

---

## Metadata Fields

- `name` — from `context.current_init.package_name`
- `version` — `"1.0.0"`
- `description` — from `context.current_init.description`
- `main` — `"app.js"`
- `author` — from `context.current_init.author`
- `license` — `"ISC"`

---

## Scripts
```json
"scripts": {
  "start": "node app.js",
  "dev": "nodemon --ignore 'logger/logs/' --ignore 'document/' --ext js app.js",
  "test": "jest --testEnvironment=node --forceExit",
  "docker:build": "docker build -t <service_name>:latest .",
  "docker:run": "docker run -p <port>:<port> --env-file .env <service_name>:latest",
  "docker:stop": "docker stop $(docker ps -q --filter ancestor=<service_name>:latest)",
  "docker:logs": "docker logs -f $(docker ps -q --filter ancestor=<service_name>:latest)"
}
```

Replace `<service_name>` with `context.current_init.service_name` and `<port>` with `context.current_init.port`.

---

## Core Dependencies (always included for all NodeJS services)

These are required regardless of client_type, db_type, or any other
choice:

- `express` — web framework
- `dotenv` — environment variable loading
- `localizify` — i18n translation. Pin to `^3.0.0`.
- `dayjs` — date/time formatting and manipulation. Replaces moment.
  Always include `dayjs/plugin/utc` (bundled with dayjs, no extra install).
- `jsonwebtoken` — JWT signing and verification
- `ioredis` — Redis client (lazy-connected — see generate-ioRedis)
- `nodemailer` — email sending (lazy-loaded — see generate-notification)
- `firebase-admin` — push notifications via FCM (lazy-loaded — see
  generate-notification). Always included in package.json for
  install-time availability; loaded in memory only on first push send.
- `zod` — request body validation. Replaces validatorjs.
- `pg-format` — safe dynamic SQL query building
- `express-rate-limit` — rate limiting middleware
- `cors` — cross-origin resource sharing
- `helmet` — HTTP security headers
- `pino` — structured JSON logger
- `pino-roll` — daily log file rotation transport for pino

**Removed from previous versions:**
- `moment` → replaced by `dayjs`
- `rand-token` → replaced by built-in `crypto.randomBytes()`
- `validatorjs` → replaced by `zod`

---

## Conditional Dependencies

Include based on context values:

### Based on `context.db.type`
- If `postgresql` → include `pg`
- If `mysql` → include `mysql2`
- If `mongodb` → include `mongoose`

### Based on `context.services[<name>].client_type`
- If `reactjs` → include `crypto-js`
- If `app` → include `cryptlib`

---

## Hashing Library Dependencies

Read `context.current_init.hashing_library` (or `context.services[name].hashing_library`).

If `hashing_library == "bcryptjs"`:
Add to `dependencies`:
```json
"bcryptjs": "^2.4.3"
```
If TypeScript (`language == "typescript"`), also add to `devDependencies`:
```json
"@types/bcryptjs": "^2.4.4"
```

If `hashing_library == "argon2"`:
Add to `dependencies`:
```json
"argon2": "^0.31.0"
```
(argon2 ships its own TypeScript types — no @types package needed)

---

## ORM Dependencies

Read `context.db.orm`.

If `orm == "prisma"`:
Add to `dependencies`:
```json
"@prisma/client": "^5.0.0"
```
Add to `devDependencies`:
```json
"prisma": "^5.0.0"
```
Add to `scripts`:
```json
"postinstall": "prisma generate"
```

---

## TypeScript Package.json Additions

When `context.current_init.language == "typescript"`:

Replace the default scripts with:
```json
"dev": "nodemon --exec tsx app.ts",
"build": "tsc",
"start": "node dist/app.js",
"start:dev": "tsx app.ts"
```

Add to `devDependencies`:
```json
"typescript": "^5.4.0",
"tsx": "^4.0.0",
"nodemon": "^3.1.0",
"@types/node": "^20.14.0",
"@types/express": "^4.17.21",
"@types/cors": "^2.8.17",
"@types/pino": "^7.0.0"
```

**Note:** `tsx` replaces `ts-node`. It uses esbuild internally, giving
~10x faster TypeScript execution with no separate compilation step needed
for development. No tsconfig changes required.

Note: If `hashing_library == "bcryptjs"`, also add `"@types/bcryptjs": "^2.4.4"` to devDependencies (already covered in Hashing Library Dependencies section — do not duplicate).

---

## Dev Dependencies (always included)
```json
"devDependencies": {
  "nodemon": "^3.0.0",
  "jest": "^29.0.0",
  "supertest": "^6.0.0"
}
```

---

## After Generation

The agent outputs this command in the final summary for the developer
to run:
```
cd <service_name>
npm install
```

---

## What This File Does NOT Do

- Does not pin exact versions — uses `^` (caret) ranges for all
  dependencies to allow minor/patch updates
- Does not include a `engines` field — Node version constraint is
  out of scope for scaffolding
- Does not include pre/post scripts (except Prisma postinstall)
- Does not configure Jest in package.json — a separate jest.config.js
  can be added later if needed
