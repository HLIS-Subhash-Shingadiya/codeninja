---
type: task
name: ask-project-info-doc
---

Check `context.project_info.has_doc` — if already set, skip this task entirely.

Ask the user exactly this question:

"Do you have a project information document or requirement document?
(This helps the agent understand your project deeply for better suggestions)"

Present options:
1. Yes — I have a document
2. No — skip this

Wait for user selection.

If No:
  Store: `context.project_info.has_doc = false`
  Return. Do not ask anything else.

If Yes:
  Store: `context.project_info.has_doc = true`

  Ask the user exactly this question:

  "How would you like to provide your project document?"

  Present options:
  1. Paste a URL or hosted link
  2. Paste the content directly in chat

  Wait for user selection.

  If URL:
    Ask: "Enter the document URL."
    Wait for input.
    Store: `context.project_info.doc_url = <url>`
    Store: `context.project_info.doc_source = "url"`

  If paste:
    Ask: "Paste your project document content below."
    Wait for input.
    Store: `context.project_info.doc_content = <content>`
    Store: `context.project_info.doc_source = "paste"`

  After collecting content:
    Extract and store in `context.project_info.from_doc`:
      - project_name: (if mentioned)
      - domain: (e.g. fintech, ecommerce, healthcare)
      - purpose: (one sentence summary of what the product does)
      - features: [] (list of features/modules mentioned)
      - entities: [] (data entities mentioned: users, products, orders, etc.)
      - tech_preferences: [] (any tech mentioned: nodejs, react, postgres, etc.)

Do not ask any other question in this task.
