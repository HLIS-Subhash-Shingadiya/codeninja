---
type: task
name: generate-notification
agent: nodejs-agent
---

# File: utilities/notification.js

## Purpose
Provides all outbound notification capabilities for the service in one
place. Covers three channels: email via nodemailer, SMS as a stubbed
function for future integration, and push notifications via Firebase
Cloud Messaging. Implemented as a class with all methods async. A single
instance is exported.

---

## Language Branch

Read `context.current_init.language` (or `context.services[name].language`).

**TypeScript — generate `utilities/notification.ts`:**
Same email/FCM notification utilities as JS variant with typed function signatures.
All function parameters and returns explicitly typed.

**JavaScript — generate `utilities/notification.js` (existing behavior — see below)**

---

## Dependencies to Import

- `firebase-admin` — NOT imported at the top level. Loaded lazily via
  `require('firebase-admin')` on first push notification call. See
  Lazy Init section below.
- `nodemailer` — NOT imported at the top level. Loaded lazily via
  `require('nodemailer')` on first email send call. See Lazy Init
  section below.
- `fs` — Node.js built-in. Imported at the top. Used to read the
  Firebase service account credentials file.
- `../config/constants` — imported as `GLOBALS` at top level. Used for
  APP_NAME, FIREBASE_ADMIN_JSONFILE, LOGO, and other branding values.
- `../config/common` — imported as `common` at top level. Used for the
  `insertNotification` helper to persist notification records.
- `../logger/logging` — imported as `logger` at top level. Used
  throughout for info and error logging.
- `../utilities/response` — imports `{ getMessage }` at top level. Used
  to resolve push notification message text from language keys. Never
  import localizify or call t() directly in this file.

---

## Lazy Init Pattern

Neither `firebase-admin` nor `nodemailer` is loaded when the module is
first required. Both are large optional dependencies — a service that
sends no emails or push notifications should not pay their startup cost
or fail if they are not configured.

### _getFirebaseAdmin() — private lazy loader
```javascript
let _admin = null;
function _getFirebaseAdmin() {
    if (!_admin) {
        const admin = require('firebase-admin');
        const serviceAccount = JSON.parse(
            require('fs').readFileSync(GLOBALS.FIREBASE_ADMIN_JSONFILE, 'utf8')
        );
        admin.initializeApp({ credential: admin.credential.cert(serviceAccount) });
        _admin = admin;
        logger.info('Firebase Admin SDK initialized');
    }
    return _admin;
}
```
Called once on the first push notification. Subsequent calls return the
cached `_admin`. If the service file is missing, the error surfaces on
the first push send — not at startup.

### _getTransporter() — private lazy loader
```javascript
let _transporter = null;
function _getTransporter() {
    if (!_transporter) {
        const nodemailer = require('nodemailer');
        _transporter = nodemailer.createTransport({
            host: process.env.SMTP_HOST,
            port: parseInt(process.env.SMTP_PORT, 10),
            secure: process.env.SMTP_PORT === '465',
            auth: {
                user: process.env.SMTP_USER,
                pass: process.env.SMTP_PASSWORD,
            },
        });
        logger.info('Nodemailer transporter initialized');
    }
    return _transporter;
}
```
Called once on the first email send. All subsequent email calls reuse
the same transporter. If SMTP env vars are missing, the error surfaces
on first use — not at startup.

---

## Class: Notification

---

### async sendEmail(to, subject, htmlContent)

**Purpose**: Sends a transactional HTML email using the nodemailer
transporter configured at module load.

**Parameters**:
- `to` — recipient email address string
- `subject` — email subject line string
- `htmlContent` — the complete HTML string, typically produced by a
  template function from `config/template.js`

**Flow**:

1. Build the mail options object:
   - `from` — constructed as `"APP_NAME <SMTP_USER>"` using GLOBALS.APP_NAME
     and process.env.SMTP_USER. This gives the email a friendly sender name.
   - `to` — the recipient address
   - `subject` — the subject line
   - `html` — the htmlContent string

2. Call `_getTransporter().sendMail(mailOptions)` inside a try/catch.

3. On success — log at info level: email sent, recipient address, subject.
   Return `true`.

4. On error — log at error level: failed to send email, recipient,
   subject, and error object. Return `false`. Never throw — callers
   check the return value.

---

### async sendSMS(to, message)

**Purpose**: Stub function for SMS sending. Returns true always.
Exists so model files can call it now and the real implementation
can be added later without changing any call sites.

**Parameters**:
- `to` — recipient phone number string including country code
- `message` — the SMS message body string

**Flow**:

1. Log at info level: SMS stub called, recipient, message length.
2. Return `true`.

No actual SMS sending. No external library imported. Developer adds the
real SMS provider integration here when needed (Twilio, AWS SNS, etc.)
by replacing this function body.

---

### async send_push(notification, device_type, device_token)

**Purpose**: Sends a push notification to a single device using Firebase
Cloud Messaging via the Admin SDK's `sendEachForMulticast` method.

**Parameters**:
- `lang` — language code string for the recipient's preferred language.
  e.g. `"en"`, `"ar"`. Used by getMessage to resolve the notification
  message in the correct language. Defaults to DEFAULT_LANGUAGE if
  empty or not provided.
- `notification` — object containing the notification data with these
  expected keys:
  - `notification_tag` — the localizify translation key for the message
    body text
  - `content` — object containing interpolation values for the message
    translation. Also stored as the notification data payload.
  - `primary_id` — primary entity ID related to this notification
  - `secondary_id` — secondary entity ID if applicable
  - `sender_id` — the ID of the entity that triggered this notification
- `device_type` — string indicating the device platform (e.g. `"ios"`,
  `"android"`). Received but not used in routing — FCM handles
  platform differences. Kept as parameter for logging and future use.
- `device_token` — the FCM registration token for the target device

**Flow**:

1. Resolve the notification message text:
   Call `await getMessage(lang, notification.notification_tag, notification.content)`
   from `utilities/response.js` to get the translated and interpolated
   message string. Store as `message`.

   The `lang` parameter: push notifications are sent outside the
   request cycle so `req.lang` is not available. The caller must
   pass the user's preferred language. Update the `send_push` function
   signature to accept `lang` as the first parameter:
   `async send_push(lang, notification, device_type, device_token)`

   If `lang` is not provided or is empty — default to
   `process.env.DEFAULT_LANGUAGE`.

2. Serialize notification content:
   Replace `notification.content` with `JSON.stringify(notification.content)`.
   FCM data payloads must be string values — objects are not accepted.

3. Insert notification record:
   If `notification.notification_tag` is not `"sendmessage"` — call
   `await common.insertNotification(notification)` to persist the
   notification record in the database.

4. Validate the device token:
   If `device_token` is falsy or equals the string `"0"` — log at info
   level that the token is blank and return `true`. Do not attempt to
   send to an invalid token.

5. Build the FCM payload object with these keys:
   - `tokens` — array containing `device_token` as the only element.
     `sendEachForMulticast` accepts an array of tokens.
   - `notification` object with:
     - `title` — GLOBALS.APP_NAME
     - `body` — the resolved `message` string
   - `data` object with these string values (all must be strings for
     FCM data payloads, use optional chaining and `.toString()` for
     each):
     - `title` — GLOBALS.APP_NAME
     - `body` — the resolved `message` string
     - `primary_id` — notification.primary_id as string
     - `secondary_id` — notification.secondary_id as string
     - `sender_id` — notification.sender_id as string
     - `tag` — notification.notification_tag as string
   - `apns` object for iOS-specific config:
     - `payload.aps.sound` — `"default"`

6. Call `await _getFirebaseAdmin().messaging().sendEachForMulticast(pushPayload)`.
   Store result as `pushResponse`.

7. Log at info level: the responses array from pushResponse for
   debugging.

8. Check the first response: `pushResponse.responses[0]?.success`
   - If true — log at info level: notification sent successfully.
     Return `true`.
   - If false — log at info level: notification failed, include the
     error from `pushResponse.responses[0]?.error`. Return `false`.

9. In the outer catch block — log at error level: exception caught,
   include error object. Return `false`. Never throw — callers check
   the return value.

---

## Export
```
module.exports = new Notification()
```

A single instance is created and exported. The constructor has no
logic — all setup is at module level. Imported as:
`const notification = require('../utilities/notification')`

Then used as: `notification.sendEmail(...)`, `notification.send_push(...)`

---

## .env additions required by this file

Add to the `.env` template in nodejs-agent:
```
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=
SMTP_PASSWORD=
```

---

## What This File Does NOT Do

- Does not build email HTML — that is `config/template.js`'s job.
  This file only sends what it receives.
- Does not define notification content or messages — those come from
  the caller and from language files via localizify
- Does not handle notification preferences or user opt-outs — that
  is business logic in model files
- Does not implement retry logic for failed sends — callers decide
  whether to retry
- Does not import localizify or call t() directly — all translation
  goes through getMessage from utilities/response.js
- Does not touch req or res — this is a utility, not a middleware