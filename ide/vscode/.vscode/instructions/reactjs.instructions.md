---
applyTo: "**/*.jsx,**/src/**"
---

# codeninja — ReactJS Architecture Standards

## apiClient.js — 4 Responsibilities
1. Static headers: `api-key`, `Accept-Language`, `Content-Type: text/plain`
2. Request interceptor: AES-encrypt body + attach encrypted token from localStorage
3. Response interceptor (success): decrypt + parse JSON; responsecode -1 → logout
4. Response interceptor (error): ERR_NETWORK/401 → logout + error message

## apiHandler.js Standard
- One exported async function per backend endpoint
- No try/catch, no decryption (interceptors handle it)
- All API paths here — never in page components

## Backend Linking Rule
ReactJS CANNOT be initialized without a linked NodeJS backend.
Inherits from linked service: `encryption_key`, `encryption_iv`, `api_key`, `port`.
NEVER ask user for these — always read from `context.services[linked_service]`.

## Vanilla CSS Only
- Per-page: `<PageName>.module.css`
- Global: `public/assets/css/style.css`
- No Tailwind, no CSS-in-JS

## .env Standard
```
REACT_APP_BASE_URL=http://localhost:<linked_port>/api/v1/
REACT_APP_API_KEY=<inherited>
REACT_APP_KEY=<inherited>
REACT_APP_IV=<inherited>
```

## Wave Generation Order
Before generating any file, read `.codeninja/tasks/generate-react-*.task.md`.

Wave 1: package.json, .env, .gitignore, README.md, public/index.html, public/assets/css/style.css, .htaccess (root + public)
Wave 2: src/api/apiClient.js, src/api/apiHandler.js
Wave 3: src/pages/Welcome/index.jsx, src/pages/Welcome/Welcome.module.css, src/App.jsx, src/index.jsx
Wave 4: Dockerfile, nginx.conf, .dockerignore
