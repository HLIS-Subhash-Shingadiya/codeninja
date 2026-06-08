---
type: task
name: ask-http-method
---

Ask the user exactly this question:

"Which HTTP method will this endpoint use?"

Present options:
1. GET
2. POST
3. PUT
4. PATCH
5. DELETE

Wait for user selection.

Store result in: `context.current_api.method`

Do not ask any other question in this task.
