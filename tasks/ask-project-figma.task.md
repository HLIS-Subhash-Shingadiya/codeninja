---
type: task
name: ask-project-figma
---

Check `context.project_info.has_figma` — if already set, skip this task entirely.

Ask the user exactly this question:

"Do you have a Figma design file or any UI design link for this project?"

Present options:
1. Yes — I have a Figma or design link
2. No — skip this

Wait for user selection.

If No:
  Store: `context.project_info.has_figma = false`
  Return. Do not ask anything else.

If Yes:
  Store: `context.project_info.has_figma = true`

  Ask the user exactly this question:

  "Enter the Figma link or design URL."

  Wait for input.

  Validate:
    - Should be a URL (starts with https://)
    - Figma links typically contain figma.com — inform user if it doesn't look like a Figma link,
      but still accept it (could be InVision, Zeplin, Adobe XD, etc.)

  Store: `context.project_info.figma_url = <url>`

  Ask the user exactly this question:

  "Is this Figma link publicly accessible or does it require a login?"

  Present options:
  1. Publicly accessible — anyone with the link can view
  2. Requires login — I'll describe the screens manually

  Wait for user selection.

  If publicly accessible:
    Store: `context.project_info.figma_accessible = true`
    Agent notes: "Figma link stored. Will reference for screen names, component
    naming, and UI structure when generating ReactJS components or API contracts."

  If requires login:
    Store: `context.project_info.figma_accessible = false`

    Ask the user exactly this question:

    "Briefly describe the main screens or pages in your design."

    Example: "Login, Register, Dashboard, Profile, Product List, Product Detail, Cart, Checkout"

    Wait for input.
    Store: `context.project_info.figma_screens = <input>`

  After collecting:
    Extract and store in `context.project_info.from_figma`:
      - screens: [] (list of screen/page names identified)
      - components_hinted: [] (any reusable components visible or described)
      - color_theme: "" (if determinable from description)

Do not ask any other question in this task.
