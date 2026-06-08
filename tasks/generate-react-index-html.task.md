---
type: task
name: generate-react-index-html
agent: reactjs-agent
---

# File: public/index.html

## Purpose
The single HTML shell for the entire React application. This is the only
HTML file in the project. It mounts the React app into the `#root` div.
All page content is rendered by React from `src/index.jsx` onward.

---

## Structure

Standard HTML5 document with the following elements:

### `<head>`
- `charset` meta tag: UTF-8
- `viewport` meta tag: width=device-width, initial-scale=1
- `theme-color` meta tag: a neutral default (e.g. `#000000`)
- `<title>` — from `context.current_init.service_name` in title case
- Link tag for `%PUBLIC_URL%/favicon.ico`
- Link tag for `%PUBLIC_URL%/assets/css/style.css` — the global
  stylesheet in the assets folder

### `<body>`
- A `<noscript>` tag with a message: "You need to enable JavaScript to
  run this app."
- A `<div id="root"></div>` — this is the React mount point

No other scripts or stylesheets. React injects its bundle via
`react-scripts` at build time.

---

## %PUBLIC_URL% Usage

All paths to public assets use the `%PUBLIC_URL%` prefix provided by
Create React App. This ensures correct paths in both development and
production builds regardless of the deployment subdirectory.

---

## What This File Does NOT Do

- Does not import React directly — that is handled by `src/index.jsx`
- Does not include any inline JavaScript
- Does not include CDN links for external libraries — all dependencies
  go through npm in `package.json`
- Does not include any page content — all content is rendered by React