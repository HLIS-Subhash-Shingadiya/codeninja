---
type: task
name: ask-page-path
---

Read `context.current_action.service_name`.
Read `context.services[<service_name>]`.

Scan the service's `src/pages/` directory to build a list of available pages.
For each subdirectory in `src/pages/` that contains an `index.jsx` or
`index.js` file → add it to the list as a valid page target.

Also scan `src/views/` if it exists — include those as well.

If pages are found, display them:
"Available pages in [service_name]:"
  1. [PageName] — src/pages/[PageName]/index.jsx
  2. [PageName] — src/pages/[PageName]/index.jsx
  ...

Ask the user exactly this question:

"Which page would you like to target?
Enter the page name from the list above, or type a custom path
relative to src/ (e.g. pages/Login/index.jsx)"

Wait for user input.

Validate:
- If a name from the list was entered → resolve to the full path
- If a custom path was entered → verify the file exists on disk
- If the file cannot be found → inform user and ask again

Store result in:
- `context.current_action.page_name` — the page/component display name
  (e.g. "Login", "Dashboard")
- `context.current_action.page_path` — the full relative path from service
  root (e.g. "src/pages/Login/index.jsx")

Do not ask any other question in this task.