---
type: task
name: generate-react-index-jsx
agent: reactjs-agent
---

# File: src/index.jsx

## Purpose
The JavaScript entry point for the React application. This is the file
that `react-scripts` targets when bundling. It mounts the React app
into the `#root` div defined in `public/index.html`.

---

## Dependencies to Import

- `React` from `"react"` — required for JSX in React 17 and below;
  included for compatibility even though React 18 does not require it
  in most cases
- `{ createRoot }` from `"react-dom/client"` — React 18 concurrent root
- `App` from `"./App"` — the router root component

---

## Structure

Read the `#root` DOM element via `document.getElementById('root')`.
Call `createRoot(rootElement)` to create a React 18 concurrent root.
Call `.render(<App />)` on it.

No `React.StrictMode` wrapper at scaffold time — the developer adds
it if needed. Strict mode causes double-renders in development which
can be confusing when debugging API calls.

---

## Export

No exports. This file is the entry point — it is never imported by
another file.

---

## What This File Does NOT Do

- Does not import global CSS — styles are linked in `public/index.html`
  via the `public/assets/css/style.css` link tag
- Does not configure any providers (Redux, Context) at scaffold time —
  those are added as the project grows
- Does not contain any business logic