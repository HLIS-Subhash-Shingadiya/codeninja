---
type: task
name: ask-route-description
---

Ask the user exactly this question:

"Enter a short description for this endpoint."

Example: "Fetch all products with pagination"

Wait for user input.

Store result in: `context.current_api.description`

This description will be used in:
- swagger_doc.json summary field
- Controller file JSDoc comment

Do not ask any other question in this task.
