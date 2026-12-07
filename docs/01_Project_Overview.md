# 01. Project Overview

## Community Discussion Forum with Real-Time Chat

A full-stack community platform combining discussion forums (posts, comments, tags, votes, bookmarks) with real-time chat (channels, DMs, presence, typing indicators), plus search, notifications, and moderation.

## Core Features

- **Forum**: Categories, tags, posts, threaded comments, voting, bookmarks
- **Real-time Chat**: Public channels, direct messages, presence, typing indicators
- **Authentication**: JWT with refresh token rotation, roles (ADMIN/MOD/MEMBER)
- **Search**: Full-text search via Meilisearch
- **Notifications**: Mentions, replies, DMs, system alerts
- **Moderation**: Content flags, moderation queue, user bans
- **Background Jobs**: Daily digests via BullMQ
- **File Uploads**: S3/MinIO compatible storage

## Architecture

```
apps/api    - NestJS REST API with Prisma ORM + PostgreSQL
apps/ws     - Socket.IO gateway with Redis adapter
apps/web    - Next.js App Router frontend with Tailwind CSS
infra       - Docker Compose for all services
```

## Tech Stack

- **Frontend**: Next.js 15, React 19, TypeScript, Tailwind CSS, Zustand, Socket.IO Client, TanStack Query, React Hook Form, Zod, Framer Motion, Recharts, Lucide React
- **Backend**: NestJS, Node.js, TypeScript, Prisma ORM, PostgreSQL, Passport.js, JWT, bcryptjs, class-validator, Helmet
- **Realtime**: Socket.IO, Redis, Socket.IO Redis Adapter
- **Search**: Meilisearch
- **Background Jobs**: BullMQ, Redis
- **Storage**: MinIO / S3-compatible
- **Testing**: Jest, Supertest, Playwright
- **Infrastructure**: Docker, Docker Compose
