---
type: task
name: generate-enc-dec-html
agent: nodejs-agent
---

# File: enc_dec.html

## Purpose
A standalone browser-based tool for testing AES-256-CBC encryption and
decryption using the exact same KEY and IV configured for this service.
Used exclusively by developers during development and debugging to
manually encrypt values before sending them as API request bodies, or
to decrypt API responses for inspection. This file is gitignored and
never served by the Express app.

Only generated when `client_type == "reactjs"`. Not generated for
`client_type == "app"`.

---

## Key Detail — Pre-filled KEY and IV

This is the most important aspect of this file. The KEY and IV values
hardcoded into the JavaScript must be the exact values from
`context.current_init.encryption_key` and
`context.current_init.encryption_iv` collected during
`@initialize-project`.

The agent reads these values from context and writes them literally into
the JavaScript functions. Every time this file is generated it will have
the correct credentials for this specific service instance. This is what
makes the tool useful — the developer does not need to manually copy keys.

---

## HTML Structure

Single HTML file. No external CSS files. No server-side logic. All
styling is inline in a style block in head.

### Head section
- `<title>` — use `<service_name> — Encryption & Decryption` where
  service_name comes from `context.current_init.service_name`
- Load crypto-js from CDN:
  `https://cdnjs.cloudflare.com/ajax/libs/crypto-js/4.2.0/crypto-js.min.js`
  This is loaded as a script tag before the closing body tag.

### Body section layout
- `<h1>` heading: `<SERVICE_NAME> — CryptoJS Encryption & Decryption`
  using the service name from context in uppercase.
- A `<label>` for the input area with text "Plaintext / Ciphertext:"
- A `<textarea>` with id `"plaintext"`, 10 rows, 100 cols.
- Two `<button>` elements:
  - First button: text "Encrypt", calls `encrypt()` on click
  - Second button: text "Decrypt", calls `decrypt()` on click
- A "Clear" button that clears the textarea and both result divs.
- Two result boxes each with a visible border, padding, and
  `overflow-wrap: break-word` so long cipher strings don't overflow:
  - Box 1: heading "Encrypted Data:", result div with id `"encryptedData"`
  - Box 2: heading "Decrypted Data:", result div with id `"decryptedData"`

### CSS (inline in head style block)
- Buttons: background color `#9c8cc3`, font-weight 800, padding 10px,
  border-radius 5px. Cursor pointer.
- Result boxes (class `box`): border `1px solid black`, padding 5px,
  margin-top 25px, `overflow-wrap: break-word`.
- Body: font-family sans-serif, padding 20px, max-width 900px.

---

## JavaScript Functions

All functions are in a single script block before the closing body tag,
after the crypto-js CDN script tag.

### Module-level key constants
At the top of the script block, define the KEY and IV as constants.
These are the pre-filled values from context:
```
const ENCRYPTION_KEY = CryptoJS.enc.Utf8.parse("<context.current_init.encryption_key>");
const ENCRYPTION_IV = CryptoJS.enc.Utf8.parse("<context.current_init.encryption_iv>");
```

Both parsed using `CryptoJS.enc.Utf8.parse` — consistent with how
`utilities/encryption.js` parses them for `client_type == "reactjs"`.

### encrypt()
1. Clear the decryptedData div.
2. Read value from the plaintext textarea. Store as `plaintext`.
3. Clear the plaintext textarea.
4. If plaintext is empty — alert "Please enter text to encrypt." Return.
5. Call `CryptoJS.AES.encrypt(plaintext, ENCRYPTION_KEY, { iv: ENCRYPTION_IV })`.
   Call `.toString()` on the result to get the Base64 cipher string.
6. Display the cipher string in the encryptedData div.

### decrypt()
1. Clear the encryptedData div.
2. Read value from the plaintext textarea. Store as `ciphertext`.
3. Clear the plaintext textarea.
4. If ciphertext is empty — alert "Please enter ciphertext to decrypt." Return.
5. Strip surrounding double-quote characters from ciphertext using:
   `ciphertext.replace(/^"(.*)"$/, '$1')`
   This handles the case where the developer pastes a JSON-encoded
   string that has surrounding quotes.
6. Call `CryptoJS.AES.decrypt(ciphertext, ENCRYPTION_KEY, { iv: ENCRYPTION_IV })`.
   Call `.toString(CryptoJS.enc.Utf8)` to get the plaintext string.
7. If the result is empty string — display "Decryption failed. Check
   that the input is a valid cipher string." in the decryptedData div.
   Return.
8. Display the decrypted string in the decryptedData div.

### clearAll()
1. Set textarea value to empty string.
2. Set encryptedData div innerText to empty string.
3. Set decryptedData div innerText to empty string.

---

## What This File Does NOT Do

- Does not make any HTTP requests
- Does not import or use any Node.js modules
- Does not connect to the service in any way
- Does not store or transmit the KEY or IV anywhere
- Does not handle files or binary data — text only
- Is never served by Express — opened directly in browser by developer