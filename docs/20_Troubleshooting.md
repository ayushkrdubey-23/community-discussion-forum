# 20. Troubleshooting

## Common Issues

### Database Connection Failed
```
Error: connect ECONNREFUSED localhost:5432
```
**Solution**: Ensure PostgreSQL is running:
```bash
docker compose -f infra/docker-compose.yml up -d db
```

### Prisma Client Not Generated
```
Error: Prisma Client could not be found
```
**Solution**: Run `npm run db:generate` in `apps/api/`.

### Port Already in Use
```
Error: listen EADDRINUSE: address already in use :::3001
```
**Solution**: Kill existing process or change PORT in `.env`.

### WebSocket Connection Failed
**Solution**: Ensure WS server is running on port 4001 and Redis is available. Check CORS configuration.

### Token Refresh Not Working
**Solution**: Ensure refresh token is stored in localStorage and API_URL is correct.

### Build Failures
**Solution**: Clear `.next` cache and reinstall:
```bash
rm -rf apps/web/.next
npm install
npm run build:web
```

## Logs

```bash
# API logs
docker compose logs api

# WS logs
docker compose logs ws

# Web logs
docker compose logs web

# Database logs
docker compose logs db
```

## Reset Everything

```bash
docker compose down -v
docker compose up --build
npm run db:generate
npm run db:push
npm run db:seed
```
