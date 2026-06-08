---
type: task
name: generate-prisma-schema
---

# Task: generate-prisma-schema

Condition: only run if `context.db.orm == "prisma"`. Otherwise skip entirely.

Read: `context.db.type`, `context.db.name`

Generate: `<service_name>/prisma/schema.prisma`

---

## PostgreSQL

```prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

// Models are added by the @db:create-table command.
// Each tbl_* table maps to a PascalCase Prisma model.
// Example: tbl_users → model Users { ... } with @@map("tbl_users")
```

---

## MySQL

```prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "mysql"
  url      = env("DATABASE_URL")
}

// Models are added by the @db:create-table command.
```

---

## MongoDB

```prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "mongodb"
  url      = env("DATABASE_URL")
}

// Models are added by the @db:create-table command.
// Note: MongoDB requires a replica set URL for Prisma.
```

---

After generating, inform the user:
"Run `npx prisma generate` after adding models to regenerate the Prisma client."
