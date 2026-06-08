---
type: task
name: generate-gitignore
agent: nodejs-agent
---

# File: .gitignore

## Purpose
Defines which files and directories Git should never track. Generated
once during `@initialize-project`. Ensures sensitive files (env,
keys, credentials), generated files (node_modules, logs), and
development tools (demo encryption files) are never committed.

---

## Contents

### Always include (every NodeJS service)
```
# Dependencies
node_modules/

# Environment variables
.env

# RSA keys and credentials
pem/

# Uploaded files and static assets
images/

# Log files
logger/logs/

# OS files
.DS_Store
Thumbs.db

# IDE files
.vscode/
.idea/
*.swp
*.swo

# codeninja MCP server dependencies (auto-installed by codeninja init)
.codeninja/node_modules/
```

### Include when `client_type == "reactjs"`
```
# Encryption demo tool
enc_dec.html
```

### Include when `client_type == "app"`
```
# Encryption demo tool
enc_dec.php
```

### Include when `client_type == "app"` (Firebase credentials)
```
# Firebase service account
pem/service-file.json
```

Note: `pem/` already covers this since the whole directory is ignored,
but the explicit line makes the intent clear to developers.

---

## What This File Does NOT Do

- Does not ignore `.env.example` — that file should be committed
  so other developers know what variables are needed
- Does not ignore test files
- Does not ignore the document/ swagger folder
- Does not ignore database migration files