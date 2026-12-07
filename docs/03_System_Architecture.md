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
                              ▼
                    ┌─────────────────┐
                    │   PostgreSQL    │
                    │   (Port 5432)   │
                    │   Prisma ORM    │
                    │                 │
                    │  (All data incl │
                    │  jobs, sessions,│
                    │  presence state)│
                    └─────────────────┘
                              │
                    ┌─────────────────┐
                    │   Meilisearch   │
                    │   (Port 7700)   │
                    └─────────────────┘
```

## Service Responsibilities

- **API (NestJS)**: REST endpoints, business logic, database operations, authentication, job scheduling
- **WS (Socket.IO)**: Real-time chat, presence, typing, message broadcasting (in-memory adapter)
- **Web (Next.js)**: Server-side rendered pages, client-side interactivity
- **PostgreSQL**: Primary data store for all business entities, job queue (pg-boss), sessions, presence
- **Meilisearch**: Full-text search indexing
- **MinIO**: File storage for avatars, attachments, banners

## Data Flow

1. **Forum Post Creation**: Web → API → PostgreSQL → Meilisearch (index) → WebSocket (notify)
2. **Chat Message**: Web → Socket.IO → WS → PostgreSQL → Socket.IO (broadcast to room)
3. **Authentication**: Web → API → JWT + Refresh Token → PostgreSQL (sessions)
4. **Notification**: API → PostgreSQL → Socket.IO (notify:<userId>) → Web

## Presence Tracking

Online presence is tracked in-memory on the WebSocket server instance. Each connected user's socket is mapped to their userId and joined rooms. On disconnect, the user is removed from all rooms. This is a single-instance limitation - for multi-instance deployments, a PostgreSQL-based coordination approach would be needed.
