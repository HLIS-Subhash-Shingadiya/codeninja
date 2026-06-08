---
type: task
name: ask-column-type
---

Read `context.current_db.columns` — get the column name just added.
Let col = last column in the array.

Agent auto-detects suggested type based on column name pattern:

| Pattern              | Suggested Type                                            |
|----------------------|-----------------------------------------------------------|
| `*_id`               | BIGINT NOT NULL DEFAULT 0                                 |
| `is_*`               | BOOLEAN NOT NULL DEFAULT FALSE                            |
| `*_at`               | TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP            |
| `status`             | INTEGER NOT NULL DEFAULT 0 CHECK (status IN (0, 1))       |
| `*_count`, `*_total` | BIGINT NOT NULL DEFAULT 0                                 |
| `*_price`, `*_amount`, `*_fee` | NUMERIC(18,8) NOT NULL DEFAULT 0.00000000    |
| `*_percentage`, `*_rate` | NUMERIC(6,2) NOT NULL DEFAULT 0.00                   |
| `*_volume`           | NUMERIC(20,8) NOT NULL DEFAULT 0.00000000                 |
| `email`              | VARCHAR(132) NOT NULL DEFAULT ''                          |
| `phone`              | VARCHAR(16) NOT NULL DEFAULT ''                           |
| `password`           | TEXT NOT NULL DEFAULT ''                                  |
| `*_image`, `*_icon`, `*_url` | VARCHAR(255) NOT NULL DEFAULT ''                 |
| `*_name` (person)    | VARCHAR(64) NOT NULL DEFAULT ''                           |
| `*_name` (entity)    | VARCHAR(256) NOT NULL DEFAULT ''                          |
| `symbol`             | VARCHAR(32) NOT NULL DEFAULT ''                           |
| `timezone`           | VARCHAR(64) NOT NULL DEFAULT ''                           |
| `token`, `uuid`      | TEXT NOT NULL DEFAULT ''                                  |
| `payload`, `metadata`, `*_result`, `content` | JSON NOT NULL DEFAULT '{}'     |
| `strategy`           | VARCHAR(256) NOT NULL DEFAULT ''                          |
| `description`, `*_text`, `*_html` | TEXT NOT NULL DEFAULT ''                  |
| `version`            | VARCHAR(64) NOT NULL DEFAULT ''                           |
| `ip`                 | VARCHAR(45) NOT NULL DEFAULT ''  (supports IPv6)          |
| default              | VARCHAR(255) NOT NULL DEFAULT ''                          |

Display:
"Suggested type for '[col_name]': [suggested_type]"
"Press enter to accept or choose a different type."

Present quick options if suggestion might not fit:
1. Use suggested: [suggested_type]
2. VARCHAR with custom length
3. TEXT
4. INTEGER
5. BIGINT
6. BOOLEAN
7. NUMERIC (custom precision)
8. TIMESTAMPTZ
9. JSON
10. Enter manually

Wait for user selection or enter.

Validate manual entry: must be valid PostgreSQL type syntax.

Store result in: `context.current_db.columns[last].type`

Do not ask any other question in this task.
