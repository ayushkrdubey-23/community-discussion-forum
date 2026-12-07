# 21. Deployment

## Production Checklist

- [ ] Set strong `JWT_SECRET`
- [ ] Configure production `DATABASE_URL`
- [ ] Set `MEILI_NO_ANALYTICS=true`
- [ ] Configure MinIO credentials
- [ ] Set up SSL/TLS termination
- [ ] Configure CORS origins
- [ ] Set up database backups
- [ ] Configure log aggregation
- [ ] Set up monitoring and alerting

## Deployment Options

### Docker Compose (Single Server)
```bash
docker compose -f infra/docker-compose.yml up -d
```

### Kubernetes
Deploy each service as a separate deployment with:
- api: 3 replicas
- ws: N replicas (note: Socket.IO in-memory adapter is single-instance; for multi-instance, implement PostgreSQL-based presence coordination)
- web: 2 replicas
- db: Managed PostgreSQL

### Environment-Specific Config
Use `.env.production` for production values. Never commit secrets.

## Scaling Considerations

- WS servers: Socket.IO uses in-memory adapter (single-instance). For multi-instance deployments, implement PostgreSQL-based presence coordination or use Socket.IO Redis adapter (would reintroduce Redis dependency).
- API scales horizontally (stateless)
- Database can be scaled with read replicas
- Meilisearch can be clustered
- pg-boss supports multiple workers listening on the same PostgreSQL database

## No Redis Required

This application does not require Redis for any functionality. All persistence is handled by PostgreSQL.
