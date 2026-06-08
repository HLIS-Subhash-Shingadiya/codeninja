---
type: task
name: generate-hashing
agent: nodejs-agent
---

# File: utilities/hashing.js OR utilities/hashing.ts

## Purpose
Single source of truth for all password hashing and verification in the service.
All code that needs to hash or verify a password calls this module.
No other file in the service imports bcryptjs or argon2 directly.
This file handles one-way password storage ONLY.

## SCOPE BOUNDARY

NEVER use `encryption.js` / `decrypt` / AES / KEY / IV in this file.
This is not transport encryption — it is irreversible password hashing.
Do not import or reference `../utilities/encryption` from this file.

---

## Active library and language

Read `context.current_init.hashing_library` (or
`context.services[<name>].hashing_library`) — value is `"bcryptjs"` or
`"argon2"`.

Read `context.current_init.language` (or `context.services[<name>].language`)
— value is `"javascript"` or `"typescript"`.

Generate the matching variant below. Do not emit unused variants.

---

## JavaScript — bcryptjs variant

```javascript
const bcrypt = require('bcryptjs');

const SALT_ROUNDS = 12;

/**
 * Hashes a plaintext password using bcrypt.
 *
 * @param {string} plaintext - The raw password string to hash.
 * @returns {Promise<string>} The bcrypt hash string.
 */
async function hashPassword(plaintext) {
    return bcrypt.hash(plaintext, SALT_ROUNDS);
}

/**
 * Verifies a plaintext password against a stored bcrypt hash.
 *
 * @param {string} plaintext - The raw password to verify.
 * @param {string} hash - The stored bcrypt hash.
 * @returns {Promise<boolean>} True if the password matches the hash.
 */
async function verifyPassword(plaintext, hash) {
    return bcrypt.compare(plaintext, hash);
}

module.exports = { hashPassword, verifyPassword };
```

---

## JavaScript — argon2 variant

```javascript
const argon2 = require('argon2');

/**
 * Hashes a plaintext password using argon2id.
 *
 * @param {string} plaintext - The raw password string to hash.
 * @returns {Promise<string>} The argon2 hash string.
 */
async function hashPassword(plaintext) {
    return argon2.hash(plaintext, { type: argon2.argon2id });
}

/**
 * Verifies a plaintext password against a stored argon2 hash.
 *
 * @param {string} plaintext - The raw password to verify.
 * @param {string} hash - The stored argon2 hash.
 * @returns {Promise<boolean>} True if the password matches the hash.
 */
async function verifyPassword(plaintext, hash) {
    return argon2.verify(hash, plaintext);
}

module.exports = { hashPassword, verifyPassword };
```

---

## TypeScript — bcryptjs variant

```typescript
import bcrypt from 'bcryptjs';

const SALT_ROUNDS = 12;

/**
 * Hashes a plaintext password using bcrypt.
 *
 * @param {string} plaintext - The raw password string to hash.
 * @returns {Promise<string>} The bcrypt hash string.
 */
export async function hashPassword(plaintext: string): Promise<string> {
    return bcrypt.hash(plaintext, SALT_ROUNDS);
}

/**
 * Verifies a plaintext password against a stored bcrypt hash.
 *
 * @param {string} plaintext - The raw password to verify.
 * @param {string} hash - The stored bcrypt hash.
 * @returns {Promise<boolean>} True if the password matches the hash.
 */
export async function verifyPassword(plaintext: string, hash: string): Promise<boolean> {
    return bcrypt.compare(plaintext, hash);
}
```

---

## TypeScript — argon2 variant

```typescript
import argon2 from 'argon2';

/**
 * Hashes a plaintext password using argon2id.
 *
 * @param {string} plaintext - The raw password string to hash.
 * @returns {Promise<string>} The argon2 hash string.
 */
export async function hashPassword(plaintext: string): Promise<string> {
    return argon2.hash(plaintext, { type: argon2.argon2id });
}

/**
 * Verifies a plaintext password against a stored argon2 hash.
 *
 * @param {string} plaintext - The raw password to verify.
 * @param {string} hash - The stored argon2 hash.
 * @returns {Promise<boolean>} True if the password matches the hash.
 */
export async function verifyPassword(plaintext: string, hash: string): Promise<boolean> {
    return argon2.verify(hash, plaintext);
}
```

---

## Export

JavaScript variants export via CommonJS:
```
module.exports = { hashPassword, verifyPassword }
```

TypeScript variants use named ES module exports (no default export).

Every file that imports this module destructures exactly what it needs:
`const { hashPassword, verifyPassword } = require('../utilities/hashing')`

---

## What This File Does NOT Do

- Does not read `req` or `res` — no Express objects
- Does not log — callers handle logging
- Does not import `encryption.js` or use AES, KEY, or IV
- Does not provide a `decrypt` or `unhash` function — hashing is irreversible
- Does not conditionally skip hashing — always hashes when called
