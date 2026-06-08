---
type: task
name: ask-table-seed-data
---

Read `context.current_db.table_purpose` to determine suggestion.

Agent evaluates:
- Reference/master data tables (country, app_content, strategy_modules, admin) → suggest YES
- User-generated data tables → suggest NO
- Event/log tables → suggest NO

Ask the user exactly this question:

"Does this table need initial seed data?"

Show recommendation: "Suggested: [YES/NO] — [reason based on table type]"

Examples of seed data:
- tbl_admin → default admin user record
- tbl_app_content → About Us, Privacy Policy, Terms of Use entries
- tbl_strategy_modules → strategy type entries

Present options:
1. Yes — this table needs initial data
2. No — no seed data needed

Wait for user selection.

Store result in: `context.current_db.needs_seed`
- Option 1 → true
- Option 2 → false

If true:
  Ask: "Will this seed data be added directly in the table setup file,
  or in a separate seed file in seeds/?"

  Present options:
  1. In the table setup file (for permanent reference/master data)
  2. In a separate seeds/ file (for development/testing data)

  Store: `context.current_db.seed_location` = "inline" | "seeds_file"

Do not ask any other question in this task beyond seed location if applicable.
