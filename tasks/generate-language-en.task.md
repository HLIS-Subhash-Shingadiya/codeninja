---
type: task
name: generate-language-en
agent: nodejs-agent
---

# File: languages/en.js

## Purpose
The base English language file. Defines all message keys used across
the entire service as a flat key-value object. Every other language file
mirrors this exact set of keys with translated values. This file is the
single source of truth for all message keys — if a key exists anywhere
in the codebase, it must be defined here.

The file is divided into clearly separated sections by comment headers.
Keys are never sorted alphabetically — they are grouped by functional
area. This makes it easy to find and add related messages together.

---

## Language Branch

Read `context.current_init.language` (or `context.services[name].language`).

**TypeScript — generate `languages/en.ts`:**
Same message key/value object as JS variant.
Use: `const messages: Record<string, string> = { ... }; export default messages;`

**JavaScript — generate `languages/en.js` (existing behavior — see below)**

---

## Structure and Sections

### Section 1 — Validator Messages
These keys are used by validatorjs as custom error message overrides.
The `:attr` placeholder is replaced by the field name at runtime by
validatorjs. These must exactly match the validatorjs rule names.

Keys to include:
- `"accepted"` — "The :attr must be accepted"
- `"email"` — "The :attr must be a valid email address"
- `"exists"` — "The selected :attr is invalid"
- `"in"` — "The selected :attr is invalid"
- `"integer"` — "The :attr must be an integer"
- `"numeric"` — "The :attr must be a number"
- `"required"` — "The :attr field is required"
- `"required_if"` — "The :attr field is required when :other is :value"
- `"required_unless"` — "The :attr field is required unless :other is
  in :values"
- `"min"` — "The :attr must be at least :min characters"
- `"max"` — "The :attr may not be greater than :max characters"
- `"string"` — "The :attr must be a string"
- `"boolean"` — "The :attr must be true or false"

---

### Section 2 — System / Infrastructure Messages
These keys are used by headerValidator, response, rateLimiter, and
other infrastructure files. They are never used by module-level business
logic.

Keys to include:
- `"rest_keywords_invalid_api_key"` — "Invalid API key"
- `"rest_keywords_tokeninvalid"` — "Invalid token provided"
- `"rest_keywords_decryption_failure"` — "Something went wrong, invalid
  encrypted payload received"
- `"rest_keywords_rate_limit_exceeded"` — "Too many requests. Please
  try again later."
- `"rest_keywords_invalidparam"` — "Invalid parameters provided"
- `"rest_keywords_something_went_wrong"` — "Oops! Something went wrong"

---

### Section 3 — Common Response Messages
These keys are used across multiple modules for standard success and
failure responses.

Keys to include:
- `"rest_keywords_success"` — "Success!"
- `"rest_keywords_nodata"` — "No data found!"
- `"rest_keywords_no_data_found"` — "No data found"
- `"rest_keywords_api_no_data"` — "No data found"
- `"rest_keywords_invalid_details"` — "Please enter valid details"
- `"rest_keywords_uploadfail"` — "Failed to upload image"
- `"rest_keywords_image_success"` — "Image uploaded successfully"

---

### Section 4 — Authentication Messages
These keys are used by the Auth module — login, logout, registration,
password reset flows.

Keys to include:
- `"rest_keywords_login_success"` — "Logged in successfully"
- `"rest_keywords_invalid_logindetails"` — "Please enter valid login
  credentials"
- `"rest_keywords_account_inactivated"` — "Your account has been
  inactivated by admin, please contact admin for more details"
- `"rest_keywords_invalid_email"` — "Please enter valid email"
- `"rest_keywords_invalid_password"` — "Your password is incorrect,
  please enter valid password"
- `"rest_keywords_userlogout_success"` — "Signed out successfully"
- `"rest_keywords_userdetails_missing"` — "Something went wrong, user
  details missing"
- `"rest_keywords_same_password_cant_besent"` — "You cannot set the
  same password"
- `"rest_keywords_password_reset_success"` — "Password reset
  successfully"
- `"rest_keywords_verification_sent_success"` — "Verification code sent
  successfully"
- `"rest_keywords_failed_sending_verification_code"` — "Something went
  wrong sending verification code, please try again"

---

### Section 5 — Push Notification Messages
These keys are used by `utilities/notification.js` for push notification
body text. The `{symbol}` and similar placeholders in values are
localizify interpolation tokens — replaced at runtime with actual values.

Keys to include:
- `"opportunity_success"` — "New opportunity available on {symbol}!
  Please check the app for more details."

---

## File Format

The file exports a plain `let messages` object (not const — to allow
future reassignment patterns in other language files that extend from
this one). The variable is named `messages`. The module.exports line
at the bottom exports it directly.

Format:
```
let messages = {
  // Section comment header
  "key": "value",
  ...
};
module.exports = messages;
```

---

## Rules for All Language Files (applies to ar.js, fr.js etc.)

When agent generates additional language files for other supported
languages:
- Copy the exact same set of keys from en.js
- Translate only the values — never the keys
- Keep the same section structure and comment headers
- Keys that cannot be translated (technical placeholders like `:attr`,
  `{symbol}`) must be preserved exactly as they appear in the English
  value
- The file is otherwise identical in structure to en.js

---

## What This File Does NOT Do

- Does not import anything
- Does not contain any functions or logic
- Does not define route paths, status codes, or configuration values
- Does not use template literals — all values are plain strings