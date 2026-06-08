---
type: task
name: generate-react-dockerfile
agent: reactjs-agent
---

# File: Dockerfile

## Purpose
Generates a multi-stage production-ready Dockerfile for the ReactJS service.
Builds the React app and serves it via nginx with proper SPA routing support.

---

## Template

```dockerfile
# Stage 1: Build the React application
FROM node:18-alpine AS builder

WORKDIR /app

# Copy package files
COPY package*.json ./

# Install dependencies
RUN npm ci

# Copy application code
COPY . .

# Build production bundle
RUN npm run build

# Stage 2: Production nginx server
FROM nginx:alpine

# Copy custom nginx config for SPA routing
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Copy built assets from builder stage
COPY --from=builder /app/build /usr/share/nginx/html

# Expose port 80
EXPOSE 80

# Health check
HEALTHCHECK --interval=30s --timeout=3s --start-period=10s --retries=3 \
  CMD wget --quiet --tries=1 --spider http://localhost:80/ || exit 1

# Start nginx
CMD ["nginx", "-g", "daemon off;"]
```

---

## Companion File: nginx.conf

Also generate `<service_name>/nginx.conf`:

```nginx
server {
    listen 80;
    server_name localhost;
    root /usr/share/nginx/html;
    index index.html;

    # Gzip compression
    gzip on;
    gzip_vary on;
    gzip_min_length 1024;
    gzip_types text/plain text/css text/xml text/javascript application/javascript application/json application/xml+rss;

    # Security headers
    add_header X-Frame-Options "SAMEORIGIN" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header X-XSS-Protection "1; mode=block" always;
    add_header Referrer-Policy "no-referrer-when-downgrade" always;

    # Cache static assets
    location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg|woff|woff2|ttf|eot)$ {
        expires 1y;
        add_header Cache-Control "public, immutable";
    }

    # SPA routing - send all requests to index.html
    location / {
        try_files $uri $uri/ /index.html;
    }

    # API proxy (optional - if backend on same host)
    # location /api {
    #     proxy_pass http://backend:3000;
    #     proxy_http_version 1.1;
    #     proxy_set_header Upgrade $http_upgrade;
    #     proxy_set_header Connection 'upgrade';
    #     proxy_set_header Host $host;
    #     proxy_cache_bypass $http_upgrade;
    # }
}
```

---

## File Locations

- Write Dockerfile to: `<service_name>/Dockerfile`
- Write nginx.conf to: `<service_name>/nginx.conf`

---

## Dependencies

- Requires `package.json` to exist (Wave 1)
- Requires `src/` directory and all React components (Wave 3)
- Can be generated in Wave 4 (post-completion)

---

## What This Dockerfile Does

1. **Multi-stage build** — discards build tools, only keeps compiled assets
2. **Nginx Alpine** — minimal production web server (~25MB total image)
3. **SPA routing** — all routes fallback to index.html for React Router
4. **Gzip compression** — reduces bandwidth usage
5. **Security headers** — XSS, clickjacking, MIME-sniffing protection
6. **Static asset caching** — 1 year cache for JS/CSS/images
7. **Health check** — container orchestration support

---

## Build Arguments (optional enhancement)

For advanced builds, support build-time environment variables:

```dockerfile
# In Stage 1, before RUN npm run build
ARG REACT_APP_BASE_URL
ARG REACT_APP_API_KEY
ARG REACT_APP_KEY
ARG REACT_APP_IV
```

This allows building different images for different environments
without changing .env files.

---

## Notes

- Final image size: ~25-35MB (nginx + compiled React bundle)
- Build time: 2-5 minutes depending on app size
- The build/ directory from `npm run build` is what gets served
- nginx handles all HTTP concerns (compression, caching, routing)
- No Node.js runtime in production image (only build stage)

---

## Security Features

- No source code in final image (only compiled bundle)
- Runs as nginx user (non-root)
- Security headers prevent common attacks
- No unnecessary packages or tools in production image

---

## Production Considerations

For production, consider:
1. Add SSL/TLS configuration to nginx.conf
2. Use multi-stage build args for different environments
3. Add CSP (Content Security Policy) headers
4. Configure nginx access/error logs
5. Add rate limiting to nginx