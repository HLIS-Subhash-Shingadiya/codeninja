---
type: task
name: ask-language-type
---

# Task: ask-language-type

Condition: only run if `context.current_init.project_type == "nodejs"`.
Skip entirely for reactjs and database-only projects.

If `context.current_init.init_mode == "fast"` → skip this task,
set `context.current_init.language = "javascript"` silently, return.

Ask: "What language would you like to use for this service?"

Options:
1. JavaScript (default) — CommonJS require/module.exports, .js files, no build step
2. TypeScript — import/export, type annotations, .ts files, compiled to dist/

Guidance:
- JavaScript: simpler setup, runs directly with node, faster to start
- TypeScript: type safety, better IDE autocomplete, recommended for larger teams

Stores: `context.current_init.language` ("javascript" | "typescript")

Do not ask any other question in this task.
