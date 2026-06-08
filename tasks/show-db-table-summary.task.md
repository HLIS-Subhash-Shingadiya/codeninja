---
type: task
name: show-db-table-summary
---

Read all values from `context.current_db` and render a complete preview of
the table file that will be generated.

Display the exact SQL that will be written — no placeholders, real values:

```
┌────────────────────────────────────────────────────────────┐
│                   TABLE GENERATION SUMMARY                  │
├────────────────────────────────────────────────────────────┤
│ File    : [file_number]-setup-tbl-[table_without_prefix].sql│
│ Table   : public.[table_name]                               │
│ Purpose : [table_purpose]                                   │
└────────────────────────────────────────────────────────────┘

Preview of generated SQL:
─────────────────────────────────────────────────────────────
-- Creating [table_name] for [table_purpose]
DROP TABLE IF EXISTS public.[table_name] CASCADE;

CREATE TABLE public.[table_name] (
    id bigint NOT NULL GENERATED ALWAYS AS IDENTITY (...),
    [col_name] [type],
    [col_name] [type],
    ...
    [status if needed]
    [is_deleted if needed]
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id)
);

[COMMENT lines for enum columns]

[INDEX lines]

ALTER TABLE public.[table_name] OWNER TO [db_user];
GRANT ALL ON TABLE public.[table_name] TO [db_user];

[SEED INSERT if applicable]
─────────────────────────────────────────────────────────────

Indexes to be created:
  ✓ [index_name] ON ([columns])
  ...

create-schema.sql will be updated to include:
  \i [file_number]-setup-tbl-[table_without_prefix].sql
```

Then ask exactly this question:

"Generate this table? (yes / no / change a value)"

- If yes → proceed to generation
- If no → abort, nothing created, inform: "No files were created."
- If change:
    Ask: "Which value would you like to change?"
    Options: table name / columns / indexes / seed data / file number
    Re-run the specific task for that value
    Return to show-db-table-summary

Do not ask any other question beyond the confirmation.
