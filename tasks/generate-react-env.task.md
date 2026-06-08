---
type: task
name: generate-react-env
agent: reactjs-agent
---

# File: .env and .env.example

## Purpose
Environment variables for the ReactJS service. All values are inherited
from the linked backend service — none are typed by the user.
`.env` is gitignored. `.env.example` is committed with all values blanked
so other developers know what variables are required.

---

## .env Contents

```
REACT_APP_BASE_URL=http://localhost:<linked_service_port>/api/v1/
REACT_APP_API_KEY=<context.current_init.api_key>
REACT_APP_KEY=<context.current_init.encryption_key>
REACT_APP_IV=<context.current_init.encryption_iv>
```

Values are read from:
- `REACT_APP_BASE_URL` — constructed from `context.current_init.linked_service_port`
- `REACT_APP_API_KEY` — from `context.current_init.api_key`
  (inherited from `context.services[linked_service].api_key`)
- `REACT_APP_KEY` — from `context.current_init.encryption_key`
  (inherited from `context.services[linked_service].encryption_key`)
- `REACT_APP_IV` — from `context.current_init.encryption_iv`
  (inherited from `context.services[linked_service].encryption_iv`)

Never ask the user for these values. They are always inherited.

---

## .env.example Contents

Same four keys, all values set to empty string:

```
REACT_APP_BASE_URL=
REACT_APP_API_KEY=
REACT_APP_KEY=
REACT_APP_IV=
```

---

## What This File Does NOT Do

- Does not include any other environment variables at scaffold time
- Does not use VITE_ prefix — this project uses Create React App
  (REACT_APP_ prefix)
- Does not expose any backend secrets beyond what is already required
  to run the frontend