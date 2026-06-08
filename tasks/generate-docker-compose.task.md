---
type: task
name: generate-docker-compose
agent: global-agent
---

# File: docker-compose.yml

## Purpose
Orchestrates all services in the project (NodeJS APIs, ReactJS frontends,
databases, Redis) in a unified Docker environment. Generated once per
repository and updated as new services are added.

---

## Generation Logic

### When to Generate
- First `@initialize-project` in the repo (no docker-compose.yml exists)
- Any subsequent `@initialize-project` that adds a new service

### When to Update
- New service initialized → add service definition
- Service port changed → update ports mapping
- Database type changed → update db service definition

---

## Template Structure

```yaml
version: '3.8'

services:
  # Database service (if context.db.type exists)
  {db_service_name}:
    image: {db_image}
    container_name: {project_name}-{db_type}
    environment:
      {db_env_vars}
    ports:
      - "{db_port}:{db_internal_port}"
    volumes:
      - {db_data_volume}:/var/lib/{db_volume_path}
      - ./database/{db_type}/migrations:/docker-entrypoint-initdb.d:ro
    networks:
      - {project_name}-network
    healthcheck:
      test: {db_healthcheck}
      interval: 10s
      timeout: 5s
      retries: 5

  # Redis service (always included for NodeJS services)
  redis:
    image: redis:7-alpine
    container_name: {project_name}-redis
    ports:
      - "6379:6379"
    volumes:
      - redis-data:/data
    networks:
      - {project_name}-network
    command: redis-server --appendonly yes
    healthcheck:
      test: ["CMD", "redis-cli", "ping"]
      interval: 10s
      timeout: 3s
      retries: 5

  # NodeJS services (one per service in context.services where type == nodejs)
  {service_name}:
    build:
      context: ./{service_name}
      dockerfile: Dockerfile
    container_name: {project_name}-{service_name}
    environment:
      - NODE_ENV=production
      - DB_HOST={db_service_name}
      - DB_PORT={db_internal_port}
      - DB_NAME=${DB_NAME}
      - DB_USER=${DB_USER}
      - DB_PASS=${DB_PASS}
      - REDIS_HOST=redis
      - REDIS_PORT=6379
      - KEY=${KEY}
      - IV=${IV}
      - API_KEY=${API_KEY}
    ports:
      - "{service_port}:{service_port}"
    volumes:
      - ./{service_name}/logger/logs:/app/logger/logs
      - ./{service_name}/pem:/app/pem
      - ./{service_name}/images:/app/images
    depends_on:
      {db_service_name}:
        condition: service_healthy
      redis:
        condition: service_healthy
    networks:
      - {project_name}-network
    restart: unless-stopped

  # ReactJS services (one per service in context.services where type == reactjs)
  {frontend_service_name}:
    build:
      context: ./{frontend_service_name}
      dockerfile: Dockerfile
    container_name: {project_name}-{frontend_service_name}
    environment:
      - REACT_APP_BASE_URL=http://{linked_service_name}:{linked_service_port}/api/v1/
      - REACT_APP_API_KEY=${REACT_APP_API_KEY}
      - REACT_APP_KEY=${REACT_APP_KEY}
      - REACT_APP_IV=${REACT_APP_IV}
    ports:
      - "{frontend_port}:80"
    depends_on:
      - {linked_service_name}
    networks:
      - {project_name}-network
    restart: unless-stopped

networks:
  {project_name}-network:
    driver: bridge

volumes:
  {db_data_volume}:
  redis-data:
```

---

## Variable Substitution Rules

### Project-level
- `{project_name}` → `context.project_name` (lowercase, hyphens)

### Database service
- `{db_service_name}` → `postgres` | `mysql` | `mongo`
- `{db_image}` → `postgres:15-alpine` | `mysql:8` | `mongo:7`
- `{db_type}` → `context.db.type`
- `{db_port}` → `context.db.port`
- `{db_internal_port}` → 5432 (postgres) | 3306 (mysql) | 27017 (mongo)
- `{db_data_volume}` → `postgres-data` | `mysql-data` | `mongo-data`
- `{db_volume_path}` → `postgresql/data` | `mysql` | `mongodb`

### Database environment variables
**PostgreSQL:**
```yaml
POSTGRES_DB: ${DB_NAME}
POSTGRES_USER: ${DB_USER}
POSTGRES_PASSWORD: ${DB_PASS}
```

**MySQL:**
```yaml
MYSQL_DATABASE: ${DB_NAME}
MYSQL_USER: ${DB_USER}
MYSQL_PASSWORD: ${DB_PASS}
MYSQL_ROOT_PASSWORD: ${DB_ROOT_PASS}
```

**MongoDB:**
```yaml
MONGO_INITDB_ROOT_USERNAME: ${DB_USER}
MONGO_INITDB_ROOT_PASSWORD: ${DB_PASS}
MONGO_INITDB_DATABASE: ${DB_NAME}
```

### Database health checks
**PostgreSQL:**
```yaml
test: ["CMD-SHELL", "pg_isready -U ${DB_USER} -d ${DB_NAME}"]
```

**MySQL:**
```yaml
test: ["CMD", "mysqladmin", "ping", "-h", "localhost", "-u${DB_USER}", "-p${DB_PASS}"]
```

**MongoDB:**
```yaml
test: ["CMD", "mongosh", "--eval", "db.adminCommand('ping')"]
```

### NodeJS services
For each service in `context.services` where `type == "nodejs"`:
- `{service_name}` → service key from context.services
- `{service_port}` → `context.services[<service_name>].port`

### ReactJS services
For each service in `context.services` where `type == "reactjs"`:
- `{frontend_service_name}` → service key
- `{frontend_port}` → `context.services[<service_name>].port`
- `{linked_service_name}` → `context.services[<service_name>].linked_service`
- `{linked_service_port}` → `context.services[<linked_service>].port`

---

## File Location

Write to: `<repository_root>/docker-compose.yml`

---

## Companion File: .env.docker

Also generate `.env.docker` at repository root:

```env
# Database credentials
DB_NAME={context.db.name}
DB_USER={context.db.user}
DB_PASS=your_secure_password_here
DB_ROOT_PASS=your_root_password_here

# Service keys (from first NodeJS service)
KEY={encryption_key}
IV={encryption_iv}
API_KEY={api_key}

# ReactJS keys (inherited from linked service)
REACT_APP_API_KEY={api_key}
REACT_APP_KEY={encryption_key}
REACT_APP_IV={encryption_iv}
```

And `.env.docker.example` with blanked values.

---

## Update Strategy

### If docker-compose.yml already exists:
1. Read existing file
2. Parse services section
3. Add new service definition for the newly initialized service
4. Update networks and volumes if needed
5. Write back to disk

### If this is the first service:
Generate the complete file with all sections.

---

## Dependencies

- Requires at least one service in `context.services`
- Requires `context.db` to be populated (for NodeJS/database projects)
- Can be generated after all service Dockerfiles are created

---

## Usage Commands (added to README)

```bash
# Start all services
docker-compose --env-file .env.docker up -d

# Start specific service
docker-compose --env-file .env.docker up -d auth

# View logs
docker-compose logs -f auth

# Stop all services
docker-compose down

# Rebuild after code changes
docker-compose build auth
docker-compose up -d auth

# Full reset (removes volumes)
docker-compose down -v
```

---

## Security Notes

- `.env.docker` should be in `.gitignore` (secrets never committed)
- `.env.docker.example` is committed (structure without values)
- Database passwords must be strong in production
- Service-to-service communication happens on internal network only
- External access only through exposed ports

---

## Production Considerations

For production deployment, this compose file should be:
1. Split into `docker-compose.yml` (base) + `docker-compose.prod.yml` (overrides)
2. Use Docker secrets instead of environment variables
3. Add resource limits (CPU, memory)
4. Add logging drivers
5. Use external volumes for data persistence
6. Add traefik/nginx for reverse proxy and SSL