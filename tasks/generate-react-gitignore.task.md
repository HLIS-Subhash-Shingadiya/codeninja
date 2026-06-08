---
type: task
name: generate-react-gitignore
agent: reactjs-agent
---

# File: .gitignore

## Purpose
Defines which files Git should never track for this ReactJS service.
Generated once during `@initialize-project`.

---

## Contents

### Dependencies
- `node_modules/`

### Environment variables (sensitive — never commit)
- `.env`
- `.env.local`
- `.env.*.local`

### Build output
- `build/`

### OS files
- `.DS_Store`
- `Thumbs.db`

### IDE files
- `.vscode/`
- `.idea/`
- `*.swp`
- `*.swo`

### Create React App debug logs
- `npm-debug.log*`
- `yarn-debug.log*`
- `yarn-error.log*`

---

## What This File Does NOT Do

- Does not ignore `.env.example` — that file is committed intentionally
- Does not ignore `public/assets/` — static assets are committed
- Does not ignore `src/` — all source code is committed