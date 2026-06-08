---
type: task
name: add-health-route
agent: nodejs-agent
---

# Add Health Check Route

## Purpose
Adds a `/health` endpoint to the default service module for Docker health checks
and monitoring systems. This should be added during the route generation in Wave 4.

---

## Implementation

When generating the default module's `route.js` file in `modules/v1/<ServiceName>/route.js`,
add this health check route:

```javascript
/**
 * Health check endpoint for container orchestration and monitoring.
 *
 * @param {Object} req - Express request object.
 * @param {Object} res - Express response object.
 */
router.get('/health', (req, res) => {
  res.status(200).json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    service: process.env.npm_package_name || 'unknown',
    uptime: process.uptime()
  });
});
```

---

## Location in File

Place this route FIRST in the route.js file, before any other routes.
This ensures health checks work even if other routes have issues.

---

## Response Format

```json
{
  "status": "healthy",
  "timestamp": "2024-03-20T10:30:45.123Z",
  "service": "auth",
  "uptime": 12345.678
}
```

---

## Security Note

- This endpoint is PUBLIC (no authentication required)
- Does not expose sensitive information
- Returns only service health status and basic metadata
- Safe to be called by Docker, Kubernetes, load balancers, etc.

---

## Integration with Dockerfile

The Dockerfile health check uses this endpoint:
```dockerfile
HEALTHCHECK --interval=30s --timeout=3s --start-period=40s --retries=3 \
  CMD node -e "require('http').get('http://localhost:{port}/api/v1/{module}/health', (r) => process.exit(r.statusCode === 200 ? 0 : 1))"
```

Where:
- `{port}` is the service port
- `{module}` is the lowercase module name (e.g., "auth")

---

## Context Registration

Add this route to context during initialization:

```javascript
context.api_routes.push({
  service: context.current_init.service_name,
  method: 'GET',
  path: `/api/v1/${moduleName.toLowerCase()}/health`,
  auth: 'none',
  description: 'Health check endpoint'
});
```

---

## Notes

- Always returns 200 status when service is running
- Can be extended later to check database connectivity, Redis, etc.
- Used by Docker, Kubernetes, AWS ECS, load balancers
- Should be the first route registered (top of the file)