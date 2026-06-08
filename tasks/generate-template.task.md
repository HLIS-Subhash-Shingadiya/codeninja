---
type: task
name: generate-template
agent: nodejs-agent
---

# File: config/template.js

## Purpose
Defines HTML email template functions for all transactional emails sent
by the service. Each template is a function that accepts a data object
and a callback. The callback is called with the complete HTML string.
All templates use GLOBALS from constants.js for branding values like
APP_NAME, LOGO, BASE_URL, and legal links. Templates are professional,
fully responsive, and styled for modern email clients.

---

## Language Branch

Read `context.current_init.language` (or `context.services[name].language`).

**TypeScript — generate `config/template.ts`:**
Same email/notification template content as JS variant.
Use `export const` and add string type annotations where applicable.

**JavaScript — generate `config/template.js` (existing behavior — see below)**

---

## Dependencies to Import

- `./constants` — imported as `GLOBALS`. Used for APP_NAME, LOGO,
  BASE_URL, UNSUBSCRIBE, TERMS_OF_USE, and PRIVACY_POLICY in all
  templates.

---

## Template Structure Rules

Every template function follows this exact signature:
`exports.<templateName> = function(result, callback)`

Where:
- `result` — plain object containing the dynamic values specific to
  this email (name, OTP, link, etc.)
- `callback` — function called with the complete HTML string as its
  only argument: `callback(htmlString)`

The HTML structure for every template must follow this layout order:
1. Full HTML document with DOCTYPE, head, viewport meta, and inline CSS
2. Email container centered at max-width 600px
3. Header section — dark background, logo image from `GLOBALS.LOGO`
4. Body section — main content area with the email message
5. Footer section — unsubscribe link, legal links, sent-to address

The CSS must be fully inlined or in a style block in head. No external
stylesheets. Use a professional color scheme derived from the project —
the agent reads `context.project_info.from_figma.color_theme` if
available, otherwise uses a professional neutral dark/light scheme.
Font: use a Google Fonts import for a clean sans-serif such as Lato
or Inter with a fallback stack.

---

## Templates to Generate

---

### exports.welcome(result, callback)

**Purpose**: Sent to a new user immediately after successful registration.

**Dynamic values in result**:
- `result.first_name` — the user's first name for the greeting
- `result.email` — the user's email address, shown in the footer

**Content**:
Header: APP_NAME logo
Body:
- Greeting: "Hello [first_name]!"
- Welcome message thanking the user for joining APP_NAME
- A brief description of what the platform offers (agent uses
  `context.project_info.summary` to write one relevant sentence here)
- A closing line encouraging the user to explore the platform
- "Thank You!" sign-off

Footer:
- "This message was sent to [email]"
- Unsubscribe link using `GLOBALS.UNSUBSCRIBE`
- Terms of use and privacy policy links

---

### exports.forgotPassword(result, callback)

**Purpose**: Sent when a user requests a password reset OTP.

**Dynamic values in result**:
- `result.first_name` — user's first name
- `result.otp_code` — the generated OTP code to display
- `result.email` — shown in footer
- `result.encoded_user_id` — appended to the unsubscribe URL

**Content**:
Header: APP_NAME logo
Body:
- Greeting: "Hello [first_name]!"
- Explanation that they requested a verification code
- The OTP displayed prominently in a centered block, bold, large text
- Instruction to use this code to reset their password
- Note that this code expires (agent adds a sensible expiry note)
- "Thank You!" sign-off

Footer:
- Sent-to address with the user's email
- Unsubscribe link with encoded_user_id appended

---

## Email Client Compatibility Requirements

All templates must include:
- `xmlns` attributes on the html element for Outlook compatibility
- `border="0" cellspacing="0" cellpadding="0"` on all table elements
- `width="100%"` on outer tables
- Inline width constraints on inner divs for Gmail compatibility
- `@media` queries for mobile breakpoints at 320px, 375px, and 414px
- `content-type` meta for IE compatibility
- Apple mail data detector disabling via CSS

---

## What This File Does NOT Do

- Does not send emails — sending is done in `utilities/notification.js`
- Does not import nodemailer or any mail transport
- Does not generate plain text versions — HTML only
- Does not validate the result object — assumes caller provides correct
  fields
- Does not use external template engines like Handlebars or EJS