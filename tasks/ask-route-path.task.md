---
type: task
name: ask-route-path
---

Read `context.current_api.module_name` to suggest a default path.
Suggested default: /[module_name_lowercase]

Ask the user exactly this question:

"Enter the route path for this endpoint."

Show suggested default: /[module_name_lowercase]

Examples:
  /products
  /products/:id
  /orders/:orderId/items

Wait for user input.

Validate:
- Must start with /
- Use :paramName for URL parameters
- Check against `context.api_routes` — must not be an exact duplicate of method+path in same service

Store result in: `context.current_api.route_path`

Do not ask any other question in this task.
