---
type: task
name: ask-api-integration-scope
---

Read `context.current_action.page_path` — the target page already set.

Ask the user exactly this question:

"What would you like to integrate on this page?"

Present options:
1. All forms and actions — wire up every form submit and every
   button action on the page to an API call
2. A specific form or action — I'll describe which one

Wait for user selection.

Store result in: `context.current_action.api_integration_scope`
- Option 1 → "all"
- Option 2 → "specific"

If option 2 (specific):
  Ask the user exactly this question:

  "Describe the form or action you want to integrate.
  Example: 'the login form', 'the delete button in the user card',
  'the search filter submit'"

  Wait for user input.
  Store result in: `context.current_action.api_integration_target`

Do not ask any other question in this task beyond the scope and
optional description questions above.