# Community Discussion Forum with Real-Time Chat

Full-stack community platform combining forum threads (posts, comments, tags, votes, bookmarks) with real-time chat (channels, DMs, presence, typing), plus search, notifications, moderation, and background jobs.

## Architecture

| Service | Technology | Port |
|---------|-----------|------|
| Web | Next.js 15, React 19, Tailwind | 3000 |
| API | NestJS, Prisma, PostgreSQL | 3001 |
| WS | Socket.IO (in-memory adapter) | 4001 |
| PostgreSQL | PostgreSQL 16 | 5432 |
| Meilisearch | Meilisearch | 7700 |
| MinIO | S3-compatible storage | 9000 |

## Quick Start

### Docker (Recommended)

```bash
# Start all services
docker compose -f infra/docker-compose.yml up --build

# Access the application
# Web: http://localhost:3000
# API: http://localhost:3001
# WS: ws://localhost:4001
```

### Local Development

```bash
# 1. Install dependencies
npm install

# 2. Set up database (PostgreSQL must be running)
npm run db:generate
npm run db:push
npm run db:seed

# 3. Start all services (3 terminals)
npm run dev:api   # Terminal 1
npm run dev:ws    # Terminal 2
npm run dev:web   # Terminal 3

# 4. Open http://localhost:3000
```

## Seed Credentials

| Email | Password | Role |
|-------|----------|------|
| admin@example.com | password123 | ADMIN |
| mod@example.com | password123 | MOD |
| member@example.com | password123 | MEMBER |

## Available Scripts

| Script | Description |
|--------|-------------|
| `npm run dev:api` | Start API in watch mode |
| `npm run dev:ws` | Start WebSocket server in watch mode |
| `npm run dev:web` | Start Next.js in dev mode |
| `npm run db:generate` | Generate Prisma Client |
| `npm run db:push` | Push Prisma schema to database |
| `npm run db:seed` | Seed development data |
| `npm run test:api` | Run API tests |
| `npm run build:api` | Build API for production |
| `npm run build:ws` | Build WebSocket server |
| `npm run build:web` | Build Next.js for production |

## Features

- **Authentication**: JWT with refresh token rotation, roles (ADMIN/MOD/MEMBER)
- **Forum**: Posts, comments, nested replies, voting, bookmarks, categories, tags
- **Real-time Chat**: Public channels, DMs, presence, typing indicators, read receipts
- **Search**: Full-text search across posts using PostgreSQL
- **Notifications**: Mentions, replies, DMs, system alerts with preferences
- **Moderation**: Content flags, moderation queue, user bans, audit log
- **Background Jobs**: Daily digests via pg-boss (PostgreSQL-backed)
- **File Uploads**: S3/MinIO compatible storage with signed URLs
- **Analytics**: Platform statistics and growth metrics

## Documentation

See `docs/` for documentation files covering architecture, database, API, deployment, and user guides.

## License

MIT
