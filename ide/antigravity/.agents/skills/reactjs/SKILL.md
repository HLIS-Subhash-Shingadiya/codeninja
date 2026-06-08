---
skill: reactjs
scope: reactjs-commands
loaded-for:
  - /codeninja:init (reactjs type)
  - @modularize
  - @validate-page
  - @integrate-api
description: >
  All technical standards for ReactJS frontend development — file structure,
  apiClient/apiHandler patterns, encryption inheritance, routing standards,
  and component conventions. The reactjs-frontend persona uses this skill.
---

# Skill: ReactJS Frontend

Technical standards for every ReactJS file in this project.

---

## Backend Linking (enforced before any generation)

```
context.current_init.linked_service     → backend service name
context.services[linked].port           → REACT_APP_BASE_URL port
context.services[linked].encryption_key → REACT_APP_KEY
context.services[linked].encryption_iv  → REACT_APP_IV
context.services[linked].api_key        → REACT_APP_API_KEY
```

These 4 values are inherited — NEVER ask the user for them.
NEVER hardcode any key, IV, or API key value.

---

## apiClient.js — Exact Specification

```javascript
// src/api/apiClient.js
// Axios instance — all cross-cutting concerns live here

import axios from 'axios';
import CryptoJS from 'crypto-js';
import { logOutRedirectCall, showErrorMessage } from '../pages/common/Utils';

const KEY = CryptoJS.enc.Hex.parse(process.env.REACT_APP_KEY);
const IV  = CryptoJS.enc.Hex.parse(process.env.REACT_APP_IV);

const axiosClient = axios.create({
  baseURL: process.env.REACT_APP_BASE_URL,
  headers: {
    'api-key': process.env.REACT_APP_API_KEY,
    'Content-Type': 'text/plain',
  },
});

// Request interceptor: encrypt body, attach token
axiosClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('wa_token');
  if (token) {
    config.headers['token'] = CryptoJS.AES.encrypt(token, KEY, { iv: IV }).toString();
  }
  if (config.data) {
    config.data = CryptoJS.AES.encrypt(JSON.stringify(config.data), KEY, { iv: IV }).toString();
  }
  return config;
});

// Response interceptor: decrypt body
axiosClient.interceptors.response.use(
  (response) => {
    try {
      const bytes = CryptoJS.AES.decrypt(response.data, KEY, { iv: IV });
      const parsed = JSON.parse(bytes.toString(CryptoJS.enc.Utf8));
      if (parsed.status === -1) { logOutRedirectCall(); }
      return { ...response, data: parsed };
    } catch {
      return response;
    }
  },
  (error) => {
    if (!error.response || error.response.status === 401) {
      logOutRedirectCall();
      showErrorMessage('Session expired. Please log in again.');
    }
    return Promise.reject(error);
  }
);

export default axiosClient;
```

---

## apiHandler.js — Pattern

```javascript
// src/api/apiHandler.js
import axiosClient from './apiClient';
import { saveWebSession } from '../pages/common/Utils';

// POST /login — authenticate user
export const webLogin = async ({ email, password }) => {
  const payload = { email, password, device_type: 'web', device_token: '' };
  const res = await axiosClient.post('/login', payload);
  if (res.data.status === 1) saveWebSession(res.data.data);
  return res.data;
};

// POST /<path> — description
export const <functionName> = async (data) => {
  const res = await axiosClient.post('/<path>', data);
  return res.data;
};
```

Rules:
- One function per endpoint
- No try/catch here — interceptors handle errors
- No decryption here — interceptors handle it
- Session saving happens in the handler, not in UI components
- Generate handlers matching `context.api_routes` for the linked service

---

## Component Standards

- Functional components only — no class components
- JSDoc above every exported function and component
- No inline styles — `.module.css` per page, `global.css` for shared
- No `console.log` — use `showMessage` / `showErrorMessage`
- No hardcoded API paths — all calls through `apiHandler.js`

---

## Welcome Page Standard

```jsx
// src/pages/Welcome/index.jsx
import React from 'react';
import styles from './Welcome.module.css';

/**
 * Default landing page displayed after app initialisation.
 * @returns {JSX.Element} Welcome screen with project name.
 */
const Welcome = () => (
  <div className={styles.container}>
    <h1>{process.env.REACT_APP_PROJECT_NAME || '<project_name>'}</h1>
    <p>Welcome. Your application is ready.</p>
  </div>
);

export default Welcome;
```

---

## App.jsx Standard

```jsx
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Welcome from './pages/Welcome';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Welcome />} />
        {/* Additional routes added as project grows */}
      </Routes>
    </BrowserRouter>
  );
}

export default App;
```

---

## @modularize Workflow

1. Scan all pages in `src/pages/`
2. Identify repeated layout blocks (header, footer, sidebar, nav)
3. Show user: "Found repeated blocks in X pages. Extract to components?"
4. For each block → create `src/components/<BlockName>/index.jsx` + `.module.css`
5. Rewrite each page to import and use the component
6. Never change the page's data-fetching logic or state — layout only

---

## @validate-page Workflow

1. Ask: which page to add validation to
2. Read the page file
3. Ask: preferred validation library (validatorjs / Yup / custom)
4. Add validation on form submit — check required fields, types, formats
5. Display error messages per field below the input
6. Never add validation that requires a backend call — client-side only

---

## @integrate-api Workflow

1. Ask: which page to wire up
2. Read the page file and `src/api/apiHandler.js`
3. Identify buttons/forms in the page that need API calls
4. Add the appropriate handler function in `apiHandler.js` if not present
5. Wire form submit and button clicks to handler functions
6. Add loading state (boolean), error state (string), success state
7. Show loading spinner during API call, error message on failure, success feedback on completion

---

## Wave Generation Order (v4.0)

Wave 1 — Foundation (read `.codeninja/tasks/generate-react-package-json.task.md` etc.):
- `package.json` → task: generate-react-package-json
- `.env` + `.env.example` → task: generate-react-env
- `.gitignore` → task: generate-react-gitignore
- `README.md` → task: generate-readme
- `public/index.html` → task: generate-react-index-html
- `.htaccess` (root + public) → task: generate-react-htaccess

Wave 2 — API Layer:
- `src/api/apiClient.js` → task: generate-react-api-client
- `src/api/apiHandler.js` → task: generate-react-api-handler

Wave 3 — Application Shell:
- `src/pages/Welcome/index.jsx` → task: generate-react-welcome-page
- `src/App.jsx` → task: generate-react-app-jsx
- `src/index.jsx` → task: generate-react-index-jsx

Wave 4 — Docker:
- `Dockerfile` + `nginx.conf` → task: generate-react-dockerfile

## .htaccess Pattern

Two files are always generated — one at service root, one in `public/`:

```apache
RewriteEngine On
RewriteBase /
RewriteCond %{REQUEST_FILENAME} !-f
RewriteCond %{REQUEST_FILENAME} !-d
RewriteRule ^ index.html [L]
```
