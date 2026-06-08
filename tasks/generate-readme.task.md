---
type: task
name: generate-readme
agent: nodejs-agent
---

# File: README.md

## Purpose
Service-level documentation file. Describes what the service does, how
to set it up from scratch, how to run it, and key architectural
decisions. Generated once during `@initialize-project`. Uses information
from context to produce a readme specific to this service.

---

## TypeScript README additions

When `language == "typescript"`, add these commands to the generated README under a `## Development` heading:

```markdown
## Development

```bash
npm run dev       # Start with ts-node (hot reload, no build)
npm run build     # Compile TypeScript to dist/
npm start         # Run compiled output (production)
npm test          # Run Jest tests
```

**First-time TypeScript setup:**
```bash
npm install
npm run build
npm start
```
```

---

## Sections to Include

---

### 1. Service Title and Description
- Heading: the service name from `context.current_init.service_name`
  in title case
- One paragraph description from `context.current_init.description`
- A metadata line showing: Type, Port, Database, Client Type,
  Encrypted Transport, Languages

---

### 2. Prerequisites
List what must be installed before running the service:
- Node.js (v18 or higher)
- npm
- The relevant database based on `context.db.type`:
  - postgresql → PostgreSQL 14+
  - mysql → MySQL 8+
  - mongodb → MongoDB 6+
- Redis (with install commands per OS — same as shown in
  show-final-summary Redis block)
- PHP (only if `client_type == "app"` — needed to run enc_dec.php)

---

### 3. Installation
```
git clone <repository>
cd <service_name>
npm install
```

---

### 4. Environment Setup
Instructions to create the `.env` file:
```
cp .env.example .env
```

Then fill in the required values. List every key from the `.env`
template defined in nodejs-agent with a one-line description of each.
Group them the same way they appear in the `.env` file.

---

### 5. Database Setup
Show the database setup commands based on `context.db.type`:

**PostgreSQL**:
```
cd database/postgresql
bash setup-database.sh      # Linux/Mac
.\setup-database.ps1        # Windows
```

**MySQL**:
```
cd database/mysql
bash setup-database.sh
```

**MongoDB**:
No migration runner — connection is automatic on service start.

---

### 6. Redis Setup
Same Redis setup block as in show-final-summary:
```
macOS:   brew install redis && brew services start redis
Linux:   sudo apt install redis-server && sudo systemctl start redis
Windows: winget install Redis.Redis && redis-server
Verify:  redis-cli ping   (expected: PONG)
```

---

### 7. Running the Service
```
# Development (with auto-restart)
npm run dev

# Production
npm start
```

Service runs at: `http://localhost:<port>`
API base path: `http://localhost:<port>/api/v1`

---

### 8. Project Structure
Show the full file structure tree using the structure from
nodejs-agent.md, filled in with the actual service name and the
actual language files generated.

---

### 9. API Documentation
Mention that Swagger documentation is available:
```
http://localhost:<port>/api/v1/docs
```
Note: Swagger UI route is added when the first module is created via
`@create-api`.

---

### 10. Encryption & Decryption Testing

If `client_type == "reactjs"`:
```
Open enc_dec.html directly in your browser.
Pre-filled with your service KEY and IV.
```

If `client_type == "app"`:
```
Run enc_dec.php on a local PHP server:
php -S localhost:8080 enc_dec.php
Then open http://localhost:8080/enc_dec.php
```

---

### 11. Key Architecture Decisions
Short bullet list covering:
- 2-layer module pattern (route + model, no controller/service)
- All responses go through utilities/response.js
- All encryption through utilities/encryption.js
- Session management via JWT + Redis version (no DB query per request)
- Language support via localizify with per-language files
- Custom file-based logger with 10-day rotation

---

## What This File Does NOT Do

- Does not document individual API endpoints — that is Swagger's job
- Does not include code samples beyond setup commands
- Does not reference internal implementation details like column names