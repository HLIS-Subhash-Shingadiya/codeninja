---
type: task
name: generate-enc-dec-php
agent: nodejs-agent
---

# File: enc_dec.php

## Purpose
A PHP-based tool for testing AES-256-CBC encryption and decryption using
the exact same KEY and IV configured for this service. Used exclusively
by developers during development. Runs as a PHP web page — the developer
opens it in a browser via a local PHP server or any server with PHP
installed. This file is gitignored and never part of the Node.js app.

Only generated when `client_type == "app"`. Not generated for
`client_type == "reactjs"`.

---

## Key Detail — Pre-filled KEY and IV

Same principle as enc_dec.html. The KEY and IV hardcoded into the PHP
must be the exact values from `context.current_init.encryption_key` and
`context.current_init.encryption_iv`.

The cryptlib PHP equivalent uses `openssl_encrypt` and `openssl_decrypt`
with AES-256-CBC. The key must be hashed with SHA-256 first to produce
a 32-byte key — this is how cryptlib derives its key from the raw KEY
string, and the PHP side must match exactly.

Key derivation in PHP:
`$secret = hash('sha256', '<context.current_init.encryption_key>')`

IV used directly as a plain string:
`$iv = '<context.current_init.encryption_iv>'`

---

## File Structure

The file is a single `.php` file that contains both HTML and PHP. The
HTML form renders first, then the PHP at the bottom processes the
submitted form and outputs results below the form.

---

## HTML Section (before closing body tag)

### Head section
- `<meta charset="utf-8">`
- `<meta http-equiv="content-type" content="text/html; charset=ISO-8859-1">`
- `<title>` — `<service_name> — Encryption & Decryption` using service
  name from context.
- CSS style block with:
  - Body: font-family sans-serif, padding 20px, max-width 900px
  - `#container`: max-width 900px, margin auto
  - Labels: font-weight bold
  - Textarea: width 100%, box-sizing border-box
  - Submit buttons: padding 8px 16px, cursor pointer, margin-right 8px
  - Result headings: cursor pointer, color #333, font-size 16px
  - Result paragraphs: background #f5f5f5, padding 10px, word-break
    break-all, border 1px solid #ddd

### Body section
- `<div id="container">`
- `<h1>` heading: `<SERVICE_NAME> — Encryption & Decryption`
- `<div id="body">`
- HTML form with:
  - `action="enc_dec.php"` method POST
  - `enctype="multipart/form-data"`
  - Label: "Text or Ciphertext"
  - Textarea: `name="data"`, `id="data"`, `required`, 90 cols, 10 rows
  - Submit button: `name="type"` `value="encrypt"` — text "Encrypt"
  - Submit button: `name="type"` `value="decrypt"` — text "Decrypt"
  - Reset button: `name="reset"` `value="Clear"` — text "Clear"

### JavaScript section (before closing body tag)
Two JavaScript functions for click-to-copy functionality:

`CopyToClipboard(containerid)`:
Handles both IE (document.selection) and modern browsers
(window.getSelection). Selects the content of the element with the
given id and executes the browser copy command.

`clearContents(containerid)`:
Sets the value of the element with the given id to empty string.

---

## PHP Section (after closing html tag)

The PHP block processes the form submission. It runs after the HTML
has been sent to the browser.

### Constants
```
$encryptionMethod = 'AES-256-CBC';
$secret = hash('sha256', '<context.current_init.encryption_key>');
$iv = '<context.current_init.encryption_iv>';
```

Note on key derivation: `hash('sha256', key)` produces a 64-character
hex string. PHP's `openssl_encrypt` with AES-256 requires a 32-byte
key. When passing a hex string, openssl uses the raw bytes — which for
a 64-char hex string gives 32 bytes. This is the correct behavior and
matches how cryptlib derives its key via `getHashSha256`.

### Form processing
Check: `isset($_REQUEST['type']) && isset($_REQUEST['data']) && $_REQUEST['data'] != ''`

If not set or empty — output nothing. The page just shows the form.

**If type == "encrypt"**:
1. Trim the input: `$plaintext = trim($_REQUEST['data'])`
2. Encrypt: `$encrypt_value = openssl_encrypt($plaintext, $encryptionMethod, $secret, 0, $iv)`
3. Output a result div containing:
   - `<h2>` with `onclick="CopyToClipboard('p1')"` — text "COPY ENCRYPTED"
   - `<p id="p1">` — the encrypted value wrapped in `htmlspecialchars()`
   - `<h2>` with `onclick="CopyToClipboard('p2')"` — text "COPY ORIGINAL"
   - `<p id="p2">` — the original input wrapped in `htmlspecialchars()`

**If type == "decrypt"**:
1. Get ciphertext: `$enc = $_REQUEST['data']`
2. Decrypt: `$decrypt_value = openssl_decrypt($enc, $encryptionMethod, $secret, 0, $iv)`
3. Attempt JSON decode: `json_decode($decrypt_value)`
4. Output a result div containing:
   - `<h2>` with `onclick="CopyToClipboard('p1')"` — text "COPY ENCRYPTED"
   - `<p id="p1">` — the original cipher input wrapped in `htmlspecialchars()`
   - `<h2>` with `onclick="CopyToClipboard('p2')"` — text "COPY DECRYPTED"
   - `<p id="p2">` — the decrypted value wrapped in `htmlspecialchars()`
   - `<h2>` — text "JSON PARSED"
   - `<pre>` — `htmlspecialchars(print_r(json_decode($decrypt_value), true))`
     This shows the decoded JSON structure if the decrypted value is
     valid JSON, making it easy to inspect API response structures.

---

## What This File Does NOT Do

- Does not connect to the Node.js service
- Does not use any PHP libraries beyond built-in openssl functions
- Does not store or log any encrypted or decrypted values
- Is not part of the Node.js application in any way
- Is never required or imported by any JS file