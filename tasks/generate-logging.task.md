---
type: task
name: generate-logging
agent: nodejs-agent
---

# File: logger/logging.js

## Purpose
Custom file-based logger for the service. Every other file in the service
imports this module and calls its level functions directly. No third-party
logging library is used — this is a pure Node.js implementation using fs,
path, and moment. It writes structured JSON log entries simultaneously to
the console and to a daily rotating log file. It auto-deletes files older
than 10 days.

---

## Language Branch

Read `context.current_init.language` (or `context.services[name].language`).

**TypeScript — generate `logger/logging.ts`:**
Same custom file-based logger as JS variant with typed function signatures.
`export function log(message: string, level?: 'info' | 'error' | 'warn'): void`

**JavaScript — generate `logger/logging.js` (existing behavior — see below)**

---

## Dependencies to Import

- `fs` — Node.js built-in. Used for file existence checks, directory
  creation, appending log entries, reading directory contents, and
  deleting old files.
- `path` — Node.js built-in. Used to construct absolute file paths for
  the logs directory and individual log files.
- `moment` — third-party. Used for all date/time formatting. All
  operations use UTC via `moment.utc()` — never local time.

---

## Module-Level Definitions

### levels
A plain object that maps each log level name to its numeric severity value.
The defined levels in ascending severity order are:
- `debug` → 10
- `info` → 20
- `warning` → 30
- `error` → 40
- `critical` → 50
- `alert` → 60

These numeric values are stored in every log entry alongside the level
name string. This allows log consumers and analysis tools to filter by
numeric threshold without string comparison.

---

## Internal Functions (not exported)

---

### getLogFileName()

**Purpose**: Returns the filename string for today's log file.

**Flow**:
1. Get the current UTC date using `moment.utc()`.
2. Format it as `YYYY-MM-DD`.
3. Return the string `<formatted_date>.log.json`.
   Example return value: `2026-03-16.log.json`

This function is called on every write — it always reflects the current
UTC date at the time of the log call, not the date when the module loaded.
This ensures that log entries written after midnight go into the new day's
file automatically without any restart.

---

### ensureLogsDir()

**Purpose**: Guarantees the `logs/` directory exists before any file
write is attempted. Returns the absolute path to the logs directory.

**Flow**:
1. Construct the absolute path to the logs directory using `path.join`
   with `__dirname` and the string `'logs'`. The logs directory sits
   inside the same directory as `logging.js` itself — which is `logger/`.
   So the final path resolves to `<service_root>/logger/logs/`.
2. Check if the directory exists using `fs.existsSync`.
3. If it does not exist — create it using `fs.mkdirSync` with the option
   `{ recursive: true }`. The recursive option ensures no error is thrown
   if a parent directory is also missing.
4. Return the absolute path string.

---

### logToFile(logEntry)

**Purpose**: Writes a single log entry object to the current day's log
file. Triggers old file cleanup when a new file is created for the day.

**Parameters**:
- `logEntry` — a plain object representing one log entry. Already fully
  formed by `doLog` before being passed here.

**Flow**:
1. Call `ensureLogsDir()` to get the logs directory path.
2. Call `getLogFileName()` to get today's filename.
3. Construct the full file path by joining the directory and filename.
4. Check if the file already exists using `fs.existsSync`. Store the
   result as `isNewFile` — true if the file does not yet exist.
5. Append the log entry to the file using `fs.appendFileSync`.
   The format is: `JSON.stringify(logEntry)` followed by a newline
   character `\n`. Encoding is `utf8`.
   Using `appendFileSync` means each log entry is one line. The file is
   a newline-delimited JSON file (NDJSON format) — one JSON object per
   line, not a JSON array.
6. If `isNewFile` is true — call `cleanOldLogs(logsDir)`. Old log
   cleanup only runs when a new daily file is first created, not on
   every write. This avoids the performance cost of scanning the
   directory on every single log call.
7. Wrap the entire function body in a try/catch. On any error — write
   to `console.error` with two lines: one describing the write failure
   and one dumping the failed log entry. This is the last-resort fallback.
   The logger must never throw or crash the application.

---

### doLog(levelName, loggerData, message, data)

**Purpose**: Core formatter and dispatcher. Normalizes the input,
builds the structured log entry object, writes to console, and writes
to file.

**Parameters**:
- `levelName` — string key from the levels object. e.g. `"info"`,
  `"error"`.
- `loggerData` — plain object of static context fields bound to this
  logger instance. Spread into every entry this logger produces.
  For the default logger this is an empty object.
- `message` — string describing what happened.
- `data` — additional context object. Defaults to empty object if not
  provided.

**Flow**:
1. Normalize the `data` parameter:
   - If `data` itself is an instance of `Error` — replace it with
     `{ error: data }` so it becomes a keyed object.
   - If `data.error` exists and is an instance of `Error` — replace
     `data.error` with a plain object containing two keys:
     `message` (the error's message string) and `stack` (the error's
     stack trace string). This serializes the Error object since
     `JSON.stringify` on a raw Error produces `{}`.

2. Build the log entry object by spreading in this exact order:
   - `time`: current UTC datetime formatted as `YYYY-MM-DD HH:mm:ss`
     using `moment.utc()`.
   - `level`: the numeric value from the levels object for this levelName.
   - `levelName`: the string level name.
   - All keys from `loggerData` spread in (static context fields).
   - `message`: the message string.
   - All keys from `data` spread in (dynamic context fields).
   The spread order means that `data` keys can technically overwrite
   `loggerData` keys if they share the same name. This is intentional —
   per-call context takes priority over instance-level context.

3. Write the entry to console: call `console.log` with
   `JSON.stringify(logEntry)`. This produces a single-line JSON string
   on stdout. This happens on every log call regardless of level —
   there is no console level filtering.

4. Call `logToFile(logEntry)` to write to the file.

---

### cleanOldLogs(logsDir)

**Purpose**: Scans the logs directory and deletes any log files that are
older than 10 days from the current UTC date.

**Parameters**:
- `logsDir` — absolute path string to the logs directory.

**Flow**:
1. Read all filenames in the directory using `fs.readdirSync`. This
   returns an array of filename strings.
2. Calculate the cutoff date: `moment.utc().subtract(10, 'days')`. Store
   as `tenDaysAgo`.
3. For each filename in the array:
   a. Check if the filename ends with `.log.json`. Skip any file that
      does not match — never delete non-log files from this directory.
   b. Extract the date portion of the filename by splitting on `.log.json`
      and taking the first segment. This gives the `YYYY-MM-DD` date
      string.
   c. Parse the date string using `moment.utc(datePart, 'YYYY-MM-DD')`.
   d. If the parsed date is before `tenDaysAgo` using `.isBefore()` —
      delete the file using `fs.unlinkSync` with the full path.
   e. Wrap the delete in a try/catch. On failure — write to
      `console.error` with the filename. Never throw. A failed delete
      of an old log file must not affect anything else.

---

## Logger Factory Function

### Logger(loggerData)

**Purpose**: Factory function that creates a logger instance. Each instance
is a plain object where every key is a level name and every value is a
function that logs at that level. The `loggerData` parameter allows creating
named or contextualized sub-loggers, though the default export uses an
empty context.

**Parameters**:
- `loggerData` — plain object. Default is empty object `{}`. Any keys
  provided here are spread into every log entry produced by this instance.
  Useful for adding a `module` or `service` field to all entries from a
  specific context.

**Flow**:
1. Use `Object.keys(levels)` to get all level name strings.
2. Use `Object.fromEntries` combined with `.map` to build an object where:
   - Each key is a level name string (e.g. `"info"`, `"error"`).
   - Each value is a function that accepts `(message, data = {})` and
     calls `doLog(levelName, loggerData, message, data)`.
3. Return the resulting object.

The returned object has exactly these callable methods:
`debug(message, data)`, `info(message, data)`, `warning(message, data)`,
`error(message, data)`, `critical(message, data)`, `alert(message, data)`.

All parameters for all methods follow the same pattern:
- `message` — required string describing the event.
- `data` — optional plain object with additional context. Defaults to
  empty object if not provided. Can also be an Error instance directly.

---

## Module Export
```
const log = Logger();
module.exports = log;
```

A single default logger instance is created with empty context and
exported. Every file in the service imports this same instance.
The `Logger` factory itself is not exported — only the instance.

This means all files share one logger with no per-file context fields.
If a future need arises for per-module logging context, `Logger` can
be exported and instantiated per file — but the default pattern is the
single shared instance.

---

## What This File Does NOT Do

- Does not use winston, bunyan, pino, or any other logging library
- Does not filter log entries by level — all levels write to both
  console and file always
- Does not support log streaming, remote transports, or webhooks
- Does not rotate files mid-day — one file per UTC day only
- Does not compress old log files before deletion
- Does not read or parse existing log entries — write-only
- Does not throw under any circumstance — all errors are caught and
  written to stderr as a last resort