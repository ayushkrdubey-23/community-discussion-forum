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
- ws: 3 replicas (with Redis pub/sub)
- web: 2 replicas
- db: Managed PostgreSQL
- redis: Managed Redis with persistence

### Environment-Specific Config
Use `.env.production` for production values. Never commit secrets.

## Scaling Considerations

- WS servers scale horizontally via Redis adapter
- API scales horizontally (stateless)
- Database can be scaled with read replicas
- Meilisearch can be clustered
