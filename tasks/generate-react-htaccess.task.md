---
type: task
name: generate-react-htaccess
agent: reactjs-agent
---

# Files: .htaccess (root) and public/.htaccess

## Purpose
Apache server configuration for SPA (Single Page Application) routing.
React Router handles all client-side navigation, but Apache serves files
from disk. Without these rules, refreshing any non-root URL returns a 404
because the file does not exist on disk — only `index.html` does.

Two files are generated — one at the service root and one inside `public/`.
This covers both server configurations: where Apache's document root points
to the project root, and where it points to the `public/` folder.

---

## Root-level .htaccess

Purpose: handles routing when Apache's document root is the project root.
Rewrites all non-file, non-directory requests to `public/index.html`.

Rules to include:
- Enable the rewrite engine
- Set rewrite base to `/`
- If the request is not a real file and not a real directory,
  rewrite the request to `public/index.html` internally

---

## public/.htaccess

Purpose: handles routing when Apache's document root is the `public/`
folder (more common in shared hosting and cPanel environments).
Rewrites all non-file, non-directory requests to `index.html`.

Rules to include:
- Enable the rewrite engine
- Set rewrite base to `/`
- If the request is not a real file and not a real directory,
  rewrite the request to `index.html` internally

---

## What These Files Do NOT Do

- Do not configure SSL or HTTPS redirects — that is server-level config
- Do not set cache headers — that is handled at the CDN or server level
- Do not restrict access to any directory
- Do not apply to Nginx — a separate `nginx.conf` would be needed
  (out of scope for scaffold)