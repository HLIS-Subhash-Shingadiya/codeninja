---
type: task
name: generate-constants
agent: nodejs-agent
---

# File: config/constants.js

## Purpose
Defines all application-wide constant values in a single frozen object
exported as GLOBALS. Every file in the service that needs a shared
constant imports this module. No magic strings or hardcoded values exist
anywhere else in the codebase — they all live here. The object is frozen
using Object.freeze so no file can accidentally mutate it at runtime.

---

## Language Branch

Read `context.current_init.language` (or `context.services[name].language`).

**TypeScript — generate `config/constants.ts`:**
Same content as JS variant.
Use `export const` for all exported values.
Add type annotations where helpful: `export const PORT: number = parseInt(process.env.PORT || '3000', 10);`

**JavaScript — generate `config/constants.js` (existing behavior — see below)**

---

## Dependencies

No imports from within the service. Only reads from process.env which
is already loaded by dotenv in app.js before this module is required.

Two intermediate variables are derived from process.env before the
GLOBALS object is built, because multiple keys inside GLOBALS depend
on them:

### BASE_URL
Read from `process.env.BASE_URL`. Default to empty string if absent.
Used to construct all image URL constants that are served from the
base domain.

### S3_BUCKET_ROOT
Read from `process.env.S3_BUCKET_ROOT`. Default to empty string if
absent. Used to construct all S3-hosted asset path constants.

---

## GLOBALS Object

Built as a single Object.freeze call. Keys and their values:

### Identity
- `APP_NAME` — the human-readable name of the service. Read from
  `process.env.PROJECT_NAME`. This is the same value as the service
  name set during `@initialize-project`. Used in email templates,
  log messages, and push notification titles.

### Security
- `API_KEY` — the expected API key value for incoming request validation.
  Read from `process.env.API_KEY`.
- `KEY` — the AES encryption key. Read from `process.env.KEY`.
- `IV` — the AES initialization vector. Read from `process.env.IV`.

### URLs
- `BASE_URL` — the intermediate variable value. The base domain URL
  for this service. Used to construct asset URLs.
- `S3_BUCKET_ROOT` — the intermediate variable value. Root path for
  all S3-hosted assets.

### Image Paths
- `LOGO` — constructed as `BASE_URL + 'images/logo_white.png'`. Used
  in email templates as the header logo.
- `MESSAGE_LOGO` — constructed as `BASE_URL + 'images/email.png'`.
  Used as a secondary email image asset.
- `ARROW_IMAGE` — constructed as `BASE_URL + 'images/arrow-right.gif'`.
  Used in email templates for directional visual elements.
- `USER_IMAGE` — constructed as `S3_BUCKET_ROOT + 'users/'`. The S3
  prefix path for all user-uploaded profile images.

### Pagination
- `PER_PAGE` — default page size for all paginated queries. Value is
  the string `'100'`. Stored as a string, not a number, for direct
  use in query parameter comparisons.

### Firebase
- `FIREBASE_ADMIN_JSONFILE` — the relative path to the Firebase service
  account credentials file. Value is `'./pem/service-file.json'`.
  This file is gitignored and must be manually placed by the developer.

### App Store Links
- `ANDROID_APP` — URL to the Android app store listing. Default value
  is `'#'` as a placeholder. Developer replaces when the app is
  published.
- `IOS_APP` — URL to the iOS app store listing. Default value is `'#'`.

### Legal and Email Links
- `UNSUBSCRIBE` — base URL for the email unsubscribe endpoint. Default
  `'#'`. The full unsubscribe URL is constructed in templates by
  appending the encoded user ID.
- `TERMS_OF_USE` — URL to the terms of use page. Default `'#'`.
- `PRIVACY_POLICY` — URL to the privacy policy page. Default `'#'`.

---

## .env additions required by this file

Add to the `.env` template in nodejs-agent:
```
BASE_URL=https://yourservice.com/
S3_BUCKET_ROOT=https://yourbucket.s3.amazonaws.com/
```

---

## Export
```
module.exports = Globals;
```

The frozen object is exported directly. Imported everywhere as:
`const GLOBALS = require('../config/constants')`

---

## What This File Does NOT Do

- Does not import from any other file in the service
- Does not contain any functions or logic — values only
- Does not define HTTP status codes — those belong in a separate
  constants section if needed, not in this file
- Does not define route paths — those are defined inline in route.js
  files
- Does not mutate after load — Object.freeze enforces this