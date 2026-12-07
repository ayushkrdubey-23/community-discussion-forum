# 17. Environment Configuration

## Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| DATABASE_URL | PostgreSQL connection string | - |
| JWT_SECRET | JWT signing secret | change-me |
| PORT | API server port | 3001 |
| API_URL | API base URL | http://localhost:3001 |
| WS_URL | WebSocket server URL | http://localhost:4001 |
| PORT | WebSocket server port | 4001 |
| MEILI_HOST | Meilisearch URL | http://localhost:7700 |
| S3_ENDPOINT | S3/MinIO endpoint | http://localhost:9000 |
| S3_REGION | S3 region | us-east-1 |
| S3_ACCESS_KEY | S3 access key | minioadmin |
| S3_SECRET_KEY | S3 secret key | minioadmin |
| S3_BUCKET | S3 bucket name | community-forum |
| NEXT_PUBLIC_API_URL | Frontend API URL | http://localhost:3001 |
| NEXT_PUBLIC_WS_URL | Frontend WS URL | ws://localhost:4001 |

## Configuration Files

- `apps/api/.env` - API environment variables
- `apps/ws/.env` - WebSocket environment variables
- `.env.example` - Template for all environments

## Security Notes

- Never commit `.env` files with real secrets
- Use strong JWT_SECRET in production
- Rotate secrets regularly
- Use environment-specific configurations

## No Redis Required

This application does not use Redis. All data is stored in PostgreSQL. Real-time communication uses Socket.IO's default in-memory adapter.
