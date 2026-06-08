---
type: task
name: generate-react-package-json
agent: reactjs-agent
---

# File: package.json

## Purpose
Defines the React project metadata and all dependencies. Generated once
during `@initialize-project` for a ReactJS service. Uses context values
for name, description, and author. Includes only packages that are
actually used in the generated file set — no extras.

---

## Metadata Fields

- `name` — from `context.current_init.service_name`
- `version` — `"1.0.0"`
- `description` — from `context.current_init.description`
- `private` — `true`
- `author` — from `context.current_init.author` (may be empty string)

---

## Scripts

- `start` — `react-scripts start`
- `build` — `react-scripts build`
- `test` — `react-scripts test`
- `eject` — `react-scripts eject`
- `docker:build` — `docker build -t <service_name>:latest .`
- `docker:run` — `docker run -p 80:80 <service_name>:latest`
- `docker:stop` — `docker stop $(docker ps -q --filter ancestor=<service_name>:latest)`

Replace `<service_name>` with `context.current_init.service_name`.

---

## Dependencies

Always include:
- `react` — core React library
- `react-dom` — DOM renderer
- `react-router-dom` — client-side routing (v6)
- `react-scripts` — Create React App build toolchain
- `axios` — HTTP client used in apiClient.js
- `crypto-js` — AES-256-CBC encryption matching the linked backend

No other dependencies. Do not add UI libraries, state management
libraries, or form libraries by default. The developer adds those
as needed.

---

## Dev Dependencies

None required at scaffold time. The developer adds testing libraries
when they set up tests.

---

## Browserslist

Include the standard Create React App browserslist config:
- Production: `>0.2%`, `not dead`, `not op_mini all`
- Development: `last 1 chrome version`, `last 1 firefox version`,
  `last 1 safari version`

---

## What This File Does NOT Do

- Does not pin exact versions — uses `^` caret ranges
- Does not include TypeScript configuration
- Does not configure Jest in package.json