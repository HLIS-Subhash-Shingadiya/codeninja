---
type: task
name: generate-dockerignore
agent: nodejs-agent
---

# File: .dockerignore

## Purpose
Excludes unnecessary files and directories from the Docker build context,
reducing build time and final image size. Mirrors .gitignore but with
additional Docker-specific exclusions.

---

## Template

```
# Dependencies
node_modules/
npm-debug.log
yarn-error.log
package-lock.json

# Environment files (will be provided at runtime)
.env
.env.*
!.env.example

# Logs
logger/logs/
*.log

# Development files
.vscode/
.idea/
.cursor/
*.swp
*.swo
*~

# Testing
coverage/
.nyc_output/
*.test.js
*.spec.js
__tests__/

# Documentation
README.md
docs/
*.md
!package.json

# Git
.git/
.gitignore
.gitattributes

# Docker
Dockerfile
.dockerignore
docker-compose*.yml

# OS files
.DS_Store
Thumbs.db
.cache/

# Build artifacts
dist/
build/

# IDE configs
.codeninja/

# Demo files
enc_dec.html
enc_dec.php

# Temporary files
tmp/
temp/
*.tmp
```

---

## File Location

Write to: `<service_name>/.dockerignore`

---

## Dependencies

None — can be generated in Wave 1 alongside .gitignore

---

## What This File Does

1. **Excludes node_modules** — will be installed fresh in container
2. **Excludes .env** — environment variables passed at runtime
3. **Excludes logs** — logs are written at runtime, not baked into image
4. **Excludes development files** — IDE configs, test files, docs
5. **Excludes .codeninja** — agent system not needed in production

---

## Security Benefits

- `.env` files never accidentally copied into image
- Development-only secrets (.cursor, .vscode configs) excluded
- Smaller attack surface (fewer files in image)

---

## Performance Benefits

- Faster builds (smaller context sent to Docker daemon)
- Better layer caching (changes to excluded files don't invalidate layers)
- Smaller final image size