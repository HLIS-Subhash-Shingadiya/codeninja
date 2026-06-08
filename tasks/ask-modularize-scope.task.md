---
type: task
name: ask-modularize-scope
---

Ask the user exactly this question:

"What would you like to modularize?"

Present options:
1. All pages — scan every page in src/pages/ and modularize all of them
2. A specific page — I'll ask you which one

Wait for user selection.

Store result in: `context.current_action.modularize_scope`
- Option 1 → "all"
- Option 2 → "specific"

If option 1 (all):
  Inform user:
  "Understood. I'll scan every page and extract shared layout components
  (header, footer, sidebar, navbar, etc.) once, then apply them across
  all pages. Pages that already use components will be left unchanged."
  Return. Do not ask anything else.

If option 2 (specific):
  Run task: `ask-page-path`
  (This stores the target page into context.current_action.page_path)

Do not ask any other question in this task beyond the scope question.