# 03. System Architecture

## High-Level Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                         Clients                                 │
│  Next.js Web App (Port 3000)    Mobile / Other Clients          │
└─────────────────────────────────────────────────────────────────┘
                              │
          ┌───────────────────┼───────────────────┐
          ▼                   ▼                   ▼
┌───────────────┐   ┌─────────────────┐  ┌──────────────────┐
│   API         │   │   Socket.IO     │  │   External       │
│   (NestJS)    │   │   Gateway       │  │   Services       │
│   Port 3001   │   │   Port 4001     │  │   (MinIO, Email) │
└───────────────┘   └─────────────────┘  └──────────────────┘
          │                   │
          └───────────────────┼───────────────────┐
                              ▼                   ▼
                    ┌─────────────────┐  ┌──────────────┐
                    │   PostgreSQL    │  │    Redis     │
                    │   (Port 5432)   │  │  (Port 6379) │
                    │   Prisma ORM    │  │  (Pub/Sub,   │
                    │                 │  │  Cache,      │
                    │                 │  │  BullMQ)     │
                    └─────────────────┘  └──────────────┘
                              │
                    ┌─────────────────┐
                    │   Meilisearch   │
                    │   (Port 7700)   │
                    └─────────────────┘
```

## Service Responsibilities

- **API (NestJS)**: REST endpoints, business logic, database operations, authentication
- **WS (Socket.IO)**: Real-time chat, presence, typing, message broadcasting
- **Web (Next.js)**: Server-side rendered pages, client-side interactivity
- **PostgreSQL**: Primary data store for all business entities
- **Redis**: Pub/sub for Socket.IO scaling, BullMQ job queues, caching
- **Meilisearch**: Full-text search indexing
- **MinIO**: File storage for avatars, attachments, banners

## Data Flow

1. **Forum Post Creation**: Web → API → PostgreSQL → Meilisearch (index) → WebSocket (notify)
2. **Chat Message**: Web → Socket.IO → WS → PostgreSQL → Socket.IO (broadcast to room)
3. **Authentication**: Web → API → JWT + Refresh Token → PostgreSQL (sessions)
4. **Notification**: API → PostgreSQL → Socket.IO (notify:<userId>) → Web
