---
type: task
name: generate-react-welcome-page
agent: reactjs-agent
---

# Files: src/pages/Welcome/index.jsx and src/pages/Welcome/Welcome.module.css

## Purpose
The default landing page rendered at the `/` route. Displays a centered
welcome message using the project name. This page exists purely to
confirm the app is running correctly and to give the developer a working
starting point. It is replaced or extended as real pages are built.

---

## index.jsx

### Dependencies to Import
- `React` from `"react"`
- `styles` from `"./Welcome.module.css"` — CSS module for this page

### Structure
A single default-exported functional component named `Welcome`.

Renders a full-viewport centered container with:
- A heading displaying "Welcome to [service_name]" where `[service_name]`
  is from `context.current_init.service_name` in title case — hardcoded
  as a string in the generated file (not read from env at runtime)
- A short subtext line: "Your project is ready. Start building."
- No images, no buttons, no API calls

### JSDoc Comment
Include above the component:
- Description: "Default landing page. Replace with your application home screen."

### Export
Default export: `export default Welcome`

---

## Welcome.module.css

### Purpose
Scoped styles for the Welcome page component.

### Styles to Include

A `.container` class:
- Full viewport height (`height: 100vh`)
- Flexbox column layout centered both axes
- Background color: a clean neutral (e.g. `#f8f9fa`)

A `.title` class:
- Font size: `2rem`
- Font weight: `600`
- Color: a dark neutral (e.g. `#1a1a1a`)
- Margin bottom: `0.5rem`

A `.subtitle` class:
- Font size: `1rem`
- Color: a muted neutral (e.g. `#666666`)

---

## What These Files Do NOT Do

- Do not make any API calls
- Do not import from apiHandler.js
- Do not manage any state
- Do not include navigation or header components