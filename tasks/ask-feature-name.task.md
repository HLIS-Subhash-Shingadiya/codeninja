---
type: task
name: ask-feature-name
---

Ask the user exactly this question:

"Enter a name for this feature or design."

Example: user-authentication, product-catalog, invoice-generation

Wait for user input.

Validate:
- Lowercase, hyphens allowed, no spaces
- This will become the filename: .codeninja/agent/designs/<name>.design.md

Store result in: `context.current_design.feature_name`

Do not ask any other question in this task.
