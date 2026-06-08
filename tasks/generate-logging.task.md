---
type: task
name: generate-logging
agent: nodejs-agent
---

# File: logger/logging.js

## Purpose
Structured logger for the service built on pino. Writes JSON log entries
simultaneously to stdout and to a daily rotating file using pino-roll.
Automatically deletes log files older than 10 days on module init.
Exports a compatibility wrapper so all existing `log.info('message', data)`
call sites work without change.

---

## Language Branch

Read `context.current_init.language` (or `context.services[name].language`).

**TypeScript — generate `logger/logging.ts`** (see TypeScript section below)
**JavaScript — generate `logger/logging.js`** (see JavaScript section below)

---

## Dependencies to Import

- `pino` — structured JSON logger. `const pino = require('pino')`
- `pino-roll` — daily file rotation transport for pino.
  Used via `pino.transport(...)` — never imported directly.
- `fs` — Node.js built-in. Used for directory creation and file
  deletion in cleanup function.
- `path` — Node.js built-in. Used for path construction.

No third-party date library in this file — use native `Date` and
`toISOString()` for all date operations. No moment, no dayjs here.

---

## JavaScript — generate `logger/logging.js`

```javascript
const pino = require('pino');
const fs = require('fs');
const path = require('path');

const logsDir = path.join(__dirname, 'logs');

// ─── Directory + cleanup ────────────────────────────────────────────────────

/**
 * Ensures the logs directory exists, creating it if needed.
 */
function ensureLogsDir() {
    if (!fs.existsSync(logsDir)) {
        fs.mkdirSync(logsDir, { recursive: true });
    }
}

/**
 * Deletes log files older than 10 days from the logs directory.
 * Only deletes files matching the YYYY-MM-DD.log.json naming pattern.
 */
function cleanOldLogs() {
    try {
        const tenDaysAgo = Date.now() - (10 * 24 * 60 * 60 * 1000);
        const files = fs.readdirSync(logsDir);
        for (const file of files) {
            if (!file.endsWith('.log.json')) continue;
            const datePart = file.replace('.log.json', '');
            const fileTs = new Date(datePart + 'T00:00:00.000Z').getTime();
            if (!isNaN(fileTs) && fileTs < tenDaysAgo) {
                try {
                    fs.unlinkSync(path.join(logsDir, file));
                } catch (e) {
                    console.error('Failed to delete old log:', file, e.message);
                }
            }
        }
    } catch (e) {
        console.error('Log cleanup failed:', e.message);
    }
}

ensureLogsDir();
cleanOldLogs(); // Runs once at startup — removes files older than 10 days

// ─── Pino instance ──────────────────────────────────────────────────────────

const pinoInstance = pino(
    { level: process.env.LOG_LEVEL || 'info' },
    pino.transport({
        targets: [
            {
                target: 'pino/file',
                options: { destination: 1 },   // stdout
                level: process.env.LOG_LEVEL || 'info',
            },
            {
                target: 'pino-roll',
                options: {
                    file: path.join(logsDir, '%Y-%m-%d.log.json'),
                    frequency: 'daily',
                    utc: true,
                    mkdir: true,
                    size: '50m',
                },
                level: process.env.LOG_LEVEL || 'info',
            },
        ],
    })
);

// ─── Compatibility wrapper ───────────────────────────────────────────────────
// Preserves the existing log.info('message', data) call signature used
// across all generated files. Internally maps to pino's (data, message) order.

const log = {
    /**
     * Logs a debug-level message.
     * @param {string} message - Log message.
     * @param {Object} [data={}] - Additional context object.
     */
    debug: (message, data = {}) => pinoInstance.debug(data, message),

    /**
     * Logs an info-level message.
     * @param {string} message - Log message.
     * @param {Object} [data={}] - Additional context object.
     */
    info: (message, data = {}) => pinoInstance.info(data, message),

    /**
     * Logs a warning-level message.
     * @param {string} message - Log message.
     * @param {Object} [data={}] - Additional context object.
     */
    warning: (message, data = {}) => pinoInstance.warn(data, message),

    /**
     * Logs an error-level message.
     * @param {string} message - Log message.
     * @param {Object} [data={}] - Additional context object.
     */
    error: (message, data = {}) => pinoInstance.error(data, message),

    /**
     * Logs a critical-level message (maps to pino fatal).
     * @param {string} message - Log message.
     * @param {Object} [data={}] - Additional context object.
     */
    critical: (message, data = {}) => pinoInstance.fatal(data, message),

    /**
     * Logs an alert-level message (maps to pino fatal).
     * @param {string} message - Log message.
     * @param {Object} [data={}] - Additional context object.
     */
    alert: (message, data = {}) => pinoInstance.fatal(data, message),
};

module.exports = log;
```

---

## TypeScript — generate `logger/logging.ts`

```typescript
import pino from 'pino';
import fs from 'fs';
import path from 'path';

const logsDir = path.join(__dirname, 'logs');

function ensureLogsDir(): void {
    if (!fs.existsSync(logsDir)) {
        fs.mkdirSync(logsDir, { recursive: true });
    }
}

function cleanOldLogs(): void {
    try {
        const tenDaysAgo = Date.now() - (10 * 24 * 60 * 60 * 1000);
        const files = fs.readdirSync(logsDir);
        for (const file of files) {
            if (!file.endsWith('.log.json')) continue;
            const datePart = file.replace('.log.json', '');
            const fileTs = new Date(datePart + 'T00:00:00.000Z').getTime();
            if (!isNaN(fileTs) && fileTs < tenDaysAgo) {
                try {
                    fs.unlinkSync(path.join(logsDir, file));
                } catch (e: unknown) {
                    console.error('Failed to delete old log:', file, (e as Error).message);
                }
            }
        }
    } catch (e: unknown) {
        console.error('Log cleanup failed:', (e as Error).message);
    }
}

ensureLogsDir();
cleanOldLogs();

const pinoInstance = pino(
    { level: process.env.LOG_LEVEL || 'info' },
    pino.transport({
        targets: [
            {
                target: 'pino/file',
                options: { destination: 1 },
                level: process.env.LOG_LEVEL || 'info',
            },
            {
                target: 'pino-roll',
                options: {
                    file: path.join(logsDir, '%Y-%m-%d.log.json'),
                    frequency: 'daily',
                    utc: true,
                    mkdir: true,
                    size: '50m',
                },
                level: process.env.LOG_LEVEL || 'info',
            },
        ],
    })
);

type LogData = object | Error;

const log = {
    debug:    (message: string, data: LogData = {}) => pinoInstance.debug(data, message),
    info:     (message: string, data: LogData = {}) => pinoInstance.info(data, message),
    warning:  (message: string, data: LogData = {}) => pinoInstance.warn(data, message),
    error:    (message: string, data: LogData = {}) => pinoInstance.error(data, message),
    critical: (message: string, data: LogData = {}) => pinoInstance.fatal(data, message),
    alert:    (message: string, data: LogData = {}) => pinoInstance.fatal(data, message),
};

export default log;
```

---

## Log Level Behavior

| Level name | pino method | pino level |
|---|---|---|
| debug | debug | 20 |
| info | info | 30 |
| warning | warn | 40 |
| error | error | 50 |
| critical | fatal | 60 |
| alert | fatal | 60 |

Level filtering is controlled by `process.env.LOG_LEVEL`. Default: `'info'`.
Any log entry below the configured level is silently dropped by pino.
In production, set `LOG_LEVEL=warn` to suppress info/debug output.

---

## File Naming

pino-roll creates files named `YYYY-MM-DD.log.json` in the `logger/logs/`
directory. Each UTC day gets a new file. Files are in NDJSON format
(newline-delimited JSON) — one JSON object per line.

The `cleanOldLogs()` function expects filenames in exactly this format.
It parses the `YYYY-MM-DD` date prefix and deletes files where that date
is more than 10 days before the current UTC date. Called once at module
init (startup).

---

## .env additions required by this file

Add to the `.env` template:
```
LOG_LEVEL=info
```
Production: set to `warn` or `error` to suppress verbose output.

---

## What This File Does NOT Do

- Does not use winston, bunyan, or any other logging library
- Does not use moment or dayjs — date operations use native Date only
- Does not export the raw pino instance — only the compatibility wrapper
- Does not implement per-module child loggers (can be added later via
  `pinoInstance.child({ module: 'auth' })` if needed)
- Does not support log streaming or remote transports
- Does not throw under any circumstance — cleanup errors go to stderr only
