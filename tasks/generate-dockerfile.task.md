---
type: task
name: generate-dockerfile
agent: nodejs-agent
---

# File: Dockerfile

## Purpose
Generates a multi-stage production-ready Dockerfile for the NodeJS service.
Uses Alpine Linux for minimal image size and includes only production
dependencies in the final image.

---

## Template

```dockerfile
# Stage 1: Build dependencies
FROM node:18-alpine AS builder

WORKDIR /app

# Copy package files
COPY package*.json ./

# Install all dependencies (including devDependencies for build if needed)
RUN npm ci

# Copy application code
COPY . .

# Stage 2: Production image
FROM node:18-alpine

# Install dumb-init for proper signal handling
RUN apk add --no-cache dumb-init

# Create app user for security (don't run as root)
RUN addgroup -g 1001 -S nodejs && \
    adduser -S nodejs -u 1001

WORKDIR /app

# Copy package files
COPY package*.json ./

# Install only production dependencies
RUN npm ci --only=production && npm cache clean --force

# Copy built application from builder stage
COPY --from=builder --chown=nodejs:nodejs /app .

# Create necessary directories with proper permissions
RUN mkdir -p logger/logs pem images && \
    chown -R nodejs:nodejs logger/logs pem images

# Switch to non-root user
USER nodejs

# Expose the service port
EXPOSE {port}

# Health check
HEALTHCHECK --interval=30s --timeout=3s --start-period=40s --retries=3 \
  CMD node -e "require('http').get('http://localhost:{port}/health', (r) => process.exit(r.statusCode === 200 ? 0 : 1))"

# Use dumb-init to handle signals properly
ENTRYPOINT ["dumb-init", "--"]

# Start the application
CMD ["node", "app.js"]
```

---

## Variable Substitutions

Replace these placeholders with context values:
- `{port}` → `context.current_init.port` or `context.services[<service_name>].port`

---

## File Location

Write to: `<service_name>/Dockerfile`

---

## Dependencies

- Requires `package.json` to exist (Wave 1)
- Requires `app.js` to exist (Wave 5)
- Can be generated in Wave 6 (post-completion)

---

## What This Dockerfile Does

1. **Multi-stage build** — reduces final image size by 40-60%
2. **Alpine Linux** — minimal base image (~5MB vs ~150MB for full node)
3. **Non-root user** — security best practice
4. **dumb-init** — proper signal handling for graceful shutdowns
5. **Health check** — container orchestration support
6. **Production dependencies only** — no devDependencies in final image
7. **Layer caching** — package.json copied before app code for faster rebuilds

---

## Security Features

- Runs as non-root user (nodejs:nodejs with UID 1001)
- No unnecessary packages installed
- Proper file permissions for writable directories
- Health check endpoint at `/health` (assumes route exists)

---

## Notes

- The health check assumes a `/health` route exists on the service.
  If not present, the nodejs-agent should generate a basic health
  route in the default module during initialization.
- Image size will be approximately 120-150MB depending on dependencies
- Build time is optimized through layer caching — changing app code
  does not invalidate the npm install layer