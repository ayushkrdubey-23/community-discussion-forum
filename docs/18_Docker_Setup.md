# 18. Docker Setup

## Docker Compose Services

| Service | Port | Description |
|---------|------|-------------|
| db | 5432 | PostgreSQL 16 |
| meili | 7700 | Meilisearch |
| minio | 9000/9001 | MinIO S3-compatible storage |
| api | 3001 | NestJS API |
| ws | 4001 | Socket.IO Gateway |
| web | 3000 | Next.js Frontend |

## Quick Start

```bash
# Start all services
docker compose -f infra/docker-compose.yml up --build

# Start in background
docker compose -f infra/docker-compose.yml up -d

# View logs
docker compose -f infra/docker-compose.yml logs -f

# Stop all services
docker compose -f infra/docker-compose.yml down

# Stop and remove volumes
docker compose -f infra/docker-compose.yml down -v
```

## Health Checks

- PostgreSQL: `pg_isready`
- MinIO: `/minio/health/live` endpoint
- API and WS: Application health endpoints

## Volumes

- `pgdata`: PostgreSQL data persistence
- `miniodata`: MinIO data persistence

## No Redis Required

The docker-compose configuration does not include a Redis service. Socket.IO uses its default in-memory adapter, and pg-boss uses PostgreSQL for job queue storage.
