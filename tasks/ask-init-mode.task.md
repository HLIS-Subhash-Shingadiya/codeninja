---
type: task
name: ask-init-mode
---

Ask the user exactly this question:

"How would you like to set up this service?"

Present options:
1. Fast setup — I'll auto-generate secure values for keys, ports,
   and config. You only answer the essentials (9 questions).
2. Manual setup — Walk me through every value one at a time
   (22 questions).

Wait for user selection.

Store result in: `context.current_init.init_mode`
- Option 1 → "fast"
- Option 2 → "manual"

Show guidance based on selection:
- If fast → "Great. I'll generate secure defaults for all technical
  config. You'll see everything in the summary before any files
  are created — you can change any value there."
- If manual → "Understood. I'll ask you each value individually."

Do not ask any other question in this task.