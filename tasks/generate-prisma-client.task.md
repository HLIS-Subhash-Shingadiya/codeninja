---
type: task
name: generate-prisma-client
---

# Task: generate-prisma-client

Condition: only run if `context.db.orm == "prisma"`. Otherwise skip entirely.

Read: `context.current_init.language`

Generate: `<service_name>/config/prisma.js` OR `<service_name>/config/prisma.ts`

This file is the shared PrismaClient singleton. Model files import from here — never
instantiate PrismaClient directly in model files (creates multiple connection pools).

---

## JavaScript variant

```javascript
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient({
    log: process.env.NODE_ENV === 'development' ? ['query', 'error', 'warn'] : ['error'],
});

module.exports = prisma;
```

---

## TypeScript variant

```typescript
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient({
    log: process.env.NODE_ENV === 'development' ? ['query', 'error', 'warn'] : ['error'],
});

export default prisma;
```

---

## Import rule (enforce in all model files)

```javascript
// CORRECT — import the singleton
const prisma = require('../../config/prisma');

// WRONG — never instantiate directly in model files
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient(); // creates a new connection pool per instantiation
```
