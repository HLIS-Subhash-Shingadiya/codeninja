---
type: task
name: ask-test-type
---

Ask the user exactly this question:

"What would you like to do?"

Present options:
1. Generate new test file for a module
2. Run existing tests for a service

Wait for user selection.

Store result in: `context.current_test.type`
- Option 1 → "generate"
- Option 2 → "run"

Do not ask any other question in this task.
