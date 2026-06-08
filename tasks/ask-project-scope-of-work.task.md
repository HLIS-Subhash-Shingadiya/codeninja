---
type: task
name: ask-project-scope-of-work
---

Check `context.project_info.has_sow` — if already set, skip this task entirely.

Ask the user exactly this question:

"Do you have a Scope of Work (SOW) or project specification document?"

Present options:
1. Yes — I have a SOW
2. No — skip this

Wait for user selection.

If No:
  Store: `context.project_info.has_sow = false`
  Return. Do not ask anything else.

If Yes:
  Store: `context.project_info.has_sow = true`

  Ask the user exactly this question:

  "How would you like to provide your Scope of Work?"

  Present options:
  1. Paste a URL or hosted link
  2. Paste the content directly in chat

  Wait for user selection.

  If URL:
    Ask: "Enter the Scope of Work URL."
    Wait for input.
    Store: `context.project_info.sow_url = <url>`
    Store: `context.project_info.sow_source = "url"`

  If paste:
    Ask: "Paste your Scope of Work content below."
    Wait for input.
    Store: `context.project_info.sow_content = <content>`
    Store: `context.project_info.sow_source = "paste"`

  After collecting content:
    Extract and store in `context.project_info.from_sow`:
      - phases: [] (project phases or milestones if listed)
      - deliverables: [] (specific deliverables mentioned)
      - apis_expected: [] (any APIs or endpoints mentioned)
      - tables_expected: [] (any data structures or entities mentioned)
      - integrations: [] (third-party services: payment gateways, SMS, email, etc.)
      - constraints: [] (performance, security, compliance requirements mentioned)
      - timeline: "" (any timeline info mentioned)

Do not ask any other question in this task.
