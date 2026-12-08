# Community Discussion Forum with Real-Time Chat

[![Next.js](https://img.shields.io/badge/Next.js-15.1.0-black?style=flat-square&logo=next.js)](https://nextjs.org/)
[![NestJS](https://img.shields.io/badge/NestJS-11-red?style=flat-square&logo=nestjs)](https://nestjs.com/)
[![Socket.IO](https://img.shields.io/badge/Socket.IO-4.7.5-black?style=flat-square&logo=socket.io)](https://socket.io/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16-blue?style=flat-square&logo=postgresql)](https://www.postgresql.org/)
[![Prisma](https://img.shields.io/badge/Prisma-6-black?style=flat-square&logo=prisma)](https://www.prisma.io/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-3.4-38bdf8?style=flat-square&logo=tailwindcss)](https://tailwindcss.com/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.7-blue?style=flat-square&logo=typescript)](https://www.typescriptlang.org/)

Full-stack community platform combining forum threads (posts, comments, tags, votes, bookmarks) with real-time chat (channels, DMs, presence, typing), plus search, notifications, moderation, and background jobs.

A monorepo with three workspaces: a Next.js frontend, a NestJS REST API, and a Socket.IO WebSocket service, all backed by PostgreSQL via Prisma ORM.

## Table of Contents

- [Project Overview](#project-overview)
- [Key Features](#key-features)
- [Technology Stack](#technology-stack)
- [Project Architecture](#project-architecture)
- [Folder Structure](#folder-structure)
- [Prerequisites](#prerequisites)
- [Installation and Setup](#installation-and-setup)
- [Environment Variables](#environment-variables)
- [Running the Application](#running-the-application)
- [Database Design](#database-design)
- [API Documentation](#api-documentation)
- [Real-Time Communication](#real-time-communication)
- [Screenshots](#screenshots)
- [Testing and Validation](#testing-and-validation)
- [Security Considerations](#security-considerations)
- [Future Improvements](#future-improvements)
- [Learning Outcomes](#learning-outcomes)
- [Author](#author)
- [Acknowledgement](#acknowledgement)
- [License](#license)

## Project Overview

The Community Discussion Forum with Real-Time Chat is a full-stack platform that brings together asynchronous forum discussions and synchronous real-time messaging in a single application.

**What the platform does:**
- Users can register, authenticate, and participate in topic-based communities.
- Create, read, vote on, and bookmark discussion posts with nested comments and replies.
- Join public or private communities and browse categories and tags.
- Exchange real-time messages in chat channels and direct messages with presence indicators and typing status.
- Receive notifications for mentions, replies, and direct messages.
- Moderators and administrators can flag content, ban users, and review moderation queues.
- Background jobs deliver daily digest emails.

**The problem it solves:**
Many community platforms force users to choose between slow, threaded forums and fragmented real-time chat. This project unifies both experiences so users can have long-form discussions and live conversations without leaving the platform.

**Who can use it:**
- Community members who want to discuss topics, ask questions, and share resources.
- Moderators who need tools to flag content, manage users, and review reports.
- Administrators who oversee communities, roles, analytics, and platform health.

**How users communicate and participate:**
Users authenticate via JWT, browse communities and posts, create content, vote and comment, bookmark items for later, and open real-time chat rooms for live discussion. Role-based access (ADMIN, MOD, MEMBER) controls moderation and administrative actions.

## Key Features

All features below are verified against the source code.

| Feature | Description | Status |
|---|---|---|
| User registration and login | Email/password authentication with JWT access and refresh tokens | Implemented |
| JWT-based authentication | Stateless access tokens with refresh-token rotation and session tracking | Implemented |
| Discussion post creation | Create posts with Markdown content, categories, tags, and community assignment | Implemented |
| Community-based discussions | Public/private communities with membership management | Implemented |
| Post voting | Upvote/downvote posts with score tracking | Implemented |
| Comments and engagement | Nested comment replies with voting | Implemented |
| Bookmark functionality | Save posts for later viewing | Implemented |
| Trending tags | Browse and filter posts by tags | Implemented |
| Popular communities | Browse and join communities | Implemented |
| Real-time chat | Socket.IO chat rooms (channel and DM), presence, typing indicators | Implemented |
| Responsive interface | Next.js App Router with Tailwind CSS | Implemented |
| Notifications | In-app notifications with seen/unseen state and mark-as-read | Implemented |
| Moderation | Content flags, moderation queue, user bans, audit log | Implemented |
| Background jobs | Daily digest emails via pg-boss (PostgreSQL-backed) | Implemented |
| File uploads | Signed URLs for S3/MinIO-compatible storage | Implemented |
| Search | Full-text post search | Implemented |
| Analytics | Platform statistics and growth metrics (ADMIN/MOD only) | Implemented |
| File attachments | Chat messages support text, image, and file types | Implemented |
| Read receipts | Message read status tracking | Implemented |
| Password reset | Forgot/reset password flow with tokens | Implemented |
| Role-based access control | ADMIN, MOD, MEMBER roles with guarded endpoints | Implemented |
| Health checks | API health endpoint | Implemented |

**Partially implemented / noted limitations:**
- Real-time presence uses Socket.IO's default in-memory adapter, suitable for single-instance deployments only (no Redis adapter configured).
- E2E/Playwright tests are referenced in documentation but not present in the repository.
- Redis is referenced in `apps/ws/.env` (`REDIS_URL`) but the WebSocket server uses the in-memory adapter; Redis is not actually required.

## Technology Stack

### Frontend

| Technology | Version | Purpose |
|---|---|---|
| Next.js | 15.1.0 | React framework with App Router |
| React | 19.0.0 | UI library |
| TypeScript | 5.7.0 | Type safety |
| Tailwind CSS | 3.4.19 | Styling |
| Zustand | 5.0.0 | Client state management |
| Socket.IO Client | 4.7.5 | Real-time WebSocket client |
| TanStack Query | 5.0.0 | Server state management |
| React Hook Form | 7.50.0 | Form handling |
| Zod | 3.23.0 | Schema validation |
| Framer Motion | 11.18.2 | Animations |
| Recharts | 2.12.0 | Data visualization |
| Lucide React | 0.468.0 | Icons |

### Backend

| Technology | Version | Purpose |
|---|---|---|
| NestJS | 11.0.0 | Node.js framework |
| TypeScript | 5.7.0 | Type safety |
| Prisma ORM | 6.0.0 | Database ORM and migrations |
| PostgreSQL | 16 | Primary database |
| Passport.js | 0.7.0 | Authentication strategies |
| JWT (jsonwebtoken / @nestjs/jwt) | 11 / 9 | Token-based authentication |
| bcryptjs | 2.4.3 | Password hashing |
| class-validator | 0.14.1 | DTO validation |
| class-transformer | 0.5.1 | DTO transformation |
| Helmet | 8.0.0 | Security headers |
| express-rate-limit | 7.4.0 | Rate limiting |
| pg-boss | 12.41.0 | PostgreSQL-backed job queues |
| @aws-sdk/client-s3 | 3.450.0 | S3-compatible file storage |
| @nestjs/terminus | 12.0.0 | Health checks |

### Real-Time Communication

| Technology | Version | Purpose |
|---|---|---|
| Socket.IO | 4.7.5 | WebSocket server with in-memory adapter |

### Database / Search / Storage

| Technology | Version | Purpose |
|---|---|---|
| PostgreSQL | 16 | Primary data store and job queue |
| Meilisearch | - | Full-text search |
| MinIO | - | S3-compatible object storage |

### Development Tools

| Technology | Version | Purpose |
|---|---|---|
| Jest | 29.7.0 | Unit testing |
| Supertest | 7.0.0 | API integration testing |
| ts-node | 10.9.2 | TypeScript execution |
| tsx | 4.19.0 | TypeScript execution (WS) |
| Docker | - | Containerization |
| Docker Compose | - | Multi-service orchestration |

## Project Architecture

The application follows a three-service microservice-style architecture within a monorepo:

1. **Next.js Frontend** (`apps/web`, port 3000) — Server-rendered pages and client-side UI. Consumes the REST API and WebSocket service.
2. **NestJS REST API** (`apps/api`, port 3001) — Business logic, authentication, database operations, job scheduling, and file upload URLs.
3. **Socket.IO WebSocket Service** (`apps/ws`, port 4001) — Real-time chat, presence, typing indicators, and message broadcasting.

### Communication Flow

- **Forum:** Web → REST API → PostgreSQL → Meilisearch (search index)
- **Chat:** Web → Socket.IO → WS service → PostgreSQL (persist) → Socket.IO (broadcast to room)
- **Authentication:** Web → REST API → JWT + Refresh Token → PostgreSQL (sessions/refresh tokens)
- **Notifications:** REST API → PostgreSQL → Socket.IO (notify user) → Web

### Mermaid Architecture Diagram

```mermaid
graph TD
    subgraph Client["Client Layer"]
        WEB[Next.js Web App<br/>Port 3000]
    end

    subgraph Services["Service Layer"]
        API[NestJS REST API<br/>Port 3001]
        WS[Socket.IO WebSocket<br/>Port 4001]
    end

    subgraph Data["Data Layer"]
        DB[(PostgreSQL 16<br/>Port 5432)]
        MEILI[(Meilisearch<br/>Port 7700)]
        MINIO[(MinIO / S3<br/>Port 9000)]
    end

    WEB -->|REST /fetch| API
    WEB -->|Socket.IO| WS
    API -->|queries| DB
    WS -->|persist messages| DB
    API -->|index posts| MEILI
    API -->|signed URLs / files| MINIO
    WS -.->|notify| API
```

### Infrastructure (Docker)

The `infra/docker-compose.yml` file orchestrates PostgreSQL, Meilisearch, MinIO, API, WS, and Web services with health checks and volume persistence.

## Folder Structure

The project is a pnpm/npm workspace monorepo. Below is the actual source tree (excluding `node_modules`, `.next`, `dist`, and build artifacts).

```
community-discussion-forum/
├── .env.example
├── .gitignore
├── package.json
├── package-lock.json
├── README.md
├── docs/
│   ├── 01_Project_Overview.md
│   ├── 02_Requirements.md
│   ├── 03_System_Architecture.md
│   ├── 04_Technology_Stack.md
│   ├── 05_Folder_Structure.md
│   ├── 06_Database_Design.md
│   ├── 07_PostgreSQL_Setup.md
│   ├── 08_Prisma_ORM.md
│   ├── 09_Authentication_and_JWT.md
│   ├── 10_API_Documentation.md
│   ├── 11_Forum_Module.md
│   ├── 12_Real_Time_Chat.md
│   ├── 13_Search_and_Notifications.md
│   ├── 14_Moderation.md
│   ├── 15_Background_Jobs.md
│   ├── 16_Frontend_Guide.md
│   ├── 17_Environment_Configuration.md
│   ├── 18_Docker_Setup.md
│   ├── 19_Testing_Guide.md
│   ├── 20_Troubleshooting.md
│   ├── 21_Deployment.md
│   ├── 22_User_Guide.md
│   └── 23_Admin_Guide.md
├── infra/
│   ├── docker-compose.yml
│   └── seed.mjs
└── apps/
    ├── api/
    │   ├── package.json
    │   ├── tsconfig.json
    │   ├── nest-cli.json
    │   ├── Dockerfile
    │   ├── .env
    │   ├── prisma/
    │   │   ├── schema.prisma
    │   │   ├── seed.ts
    │   │   └── migrations/
    │   ├── src/
    │   │   ├── app.module.ts
    │   │   ├── main.ts
    │   │   ├── common/
    │   │   │   ├── decorators/
    │   │   │   └── guards/
    │   │   ├── auth/
    │   │   ├── users/
    │   │   ├── categories/
    │   │   ├── tags/
    │   │   ├── posts/
    │   │   ├── comments/
    │   │   ├── bookmarks/
    │   │   ├── communities/
    │   │   ├── chat/
    │   │   ├── notifications/
    │   │   ├── search/
    │   │   ├── moderation/
    │   │   ├── uploads/
    │   │   ├── analytics/
    │   │   ├── jobs/
    │   │   ├── webhooks/
    │   │   ├── health/
    │   │   └── prisma/
    │   └── test/
    │       ├── auth.test.ts
    │       ├── forum.test.ts
    │       └── setup.ts
    ├── web/
    │   ├── package.json
    │   ├── next.config.js
    │   ├── tailwind.config.js
    │   ├── postcss.config.js
    │   ├── tsconfig.json
    │   ├── Dockerfile
    │   ├── .env
    │   ├── app/
    │   │   ├── layout.tsx
    │   │   ├── page.tsx
    │   │   ├── loading.tsx
    │   │   ├── error.tsx
    │   │   ├── not-found.tsx
    │   │   ├── providers.tsx
    │   │   ├── globals.css
    │   │   ├── (auth)/layout.tsx
    │   │   ├── login/page.tsx
    │   │   ├── register/layout.tsx
    │   │   ├── new-post/page.tsx
    │   │   ├── post/[id]/page.tsx
    │   │   ├── profile/page.tsx
    │   │   ├── settings/page.tsx
    │   │   ├── bookmarks/page.tsx
    │   │   ├── notifications/page.tsx
    │   │   ├── search/page.tsx
    │   │   ├── chat/page.tsx
    │   │   ├── communities/page.tsx
    │   │   ├── admin/layout.tsx
    │   │   └── admin/page.tsx
    │   ├── components/
    │   │   ├── navbar.tsx
    │   │   └── ui/
    │   │       ├── skeleton.tsx
    │   │       ├── theme-provider.tsx
    │   │       └── toast-provider.tsx
    │   ├── lib/
    │   │   └── api.ts
    │   ├── store/
    │   │   └── auth.ts
    │   └── types/
    │       └── lucide-react.d.ts
    └── ws/
        ├── package.json
        ├── tsconfig.json
        ├── Dockerfile
        ├── .env
        └── server.ts
```

### Responsibility of Key Folders

| Folder | Responsibility |
|---|---|
| `apps/web` | Next.js frontend: App Router pages, UI components, API client (`lib/api.ts`), auth state (`store/auth.ts`) |
| `apps/api` | NestJS backend: controllers, services, DTOs, guards, modules for all domain features |
| `apps/ws` | Socket.IO WebSocket server: real-time chat, presence, typing, authentication middleware |
| `apps/api/prisma/schema.prisma` | Prisma data model defining all database tables, enums, and relationships |
| `apps/api/prisma/seed.ts` | Database seed script creating admin/mod/member users, communities, categories, tags, posts, and chat rooms |
| `infra/docker-compose.yml` | Multi-service Docker orchestration for local development |
| `.env.example` | Template for environment variables (do not commit real secrets) |

There are no shared packages in this monorepo; each workspace is independent.

## Prerequisites

- **Node.js** (v20 or higher recommended)
- **npm** (bundled with Node.js)
- **PostgreSQL 16** (running locally or via Docker)
- **Git**
- **Docker and Docker Compose** (optional, for containerized setup)

## Installation and Setup

All commands below are Windows PowerShell-compatible.

### 1. Clone the repository

```powershell
git clone https://github.com/ayushkrdubey-23/community-discussion-forum.git
cd community-discussion-forum
```

### 2. Install dependencies

From the repository root:

```powershell
npm install
```

This installs dependencies for all three workspaces (`apps/api`, `apps/web`, `apps/ws`).

### 3. Create the PostgreSQL database

Ensure PostgreSQL is running, then create the database:

```powershell
createdb -U postgres community_forum
```

Or via `psql`:

```powershell
psql -U postgres -c "CREATE DATABASE community_forum;"
```

If using Docker:

```powershell
docker compose -f infra/docker-compose.yml up db meili minio -d
```

### 4. Configure environment variables

Copy the example file and fill in values:

```powershell
Copy-Item .env.example .env
```

Edit `.env` with your database credentials, JWT secret, and service URLs. Never commit real secrets.

You may also create environment files for individual workspaces:

- `apps/api/.env` — API server variables
- `apps/ws/.env` — WebSocket server variables
- `apps/web/.env` — Next.js client variables

### 5. Generate the Prisma client

```powershell
npm run db:generate
```

### 6. Push the schema to the database

```powershell
npm run db:push
```

This synchronizes the Prisma schema with your PostgreSQL database (creates tables without migration history).

### 7. Seed the database (optional)

```powershell
npm run db:seed
```

Seed credentials:

| Email | Password | Role |
|---|---|---|
| admin@example.com | password123 | ADMIN |
| mod@example.com | password123 | MOD |
| member@example.com | password123 | MEMBER |

## Environment Variables

| Variable | Purpose | Required |
|---|---|---|
| `DATABASE_URL` | PostgreSQL connection string | Yes |
| `JWT_SECRET` | Secret for signing access and refresh tokens | Yes |
| `PORT` | API server port (default 3001) | No |
| `API_URL` | API base URL used by WS service | No |
| `WS_URL` | WebSocket server URL | No |
| `MEILI_HOST` | Meilisearch search URL | No |
| `S3_ENDPOINT` | S3/MinIO endpoint | No |
| `S3_REGION` | S3 region | No |
| `S3_ACCESS_KEY` | S3 access key | No |
| `S3_SECRET_KEY` | S3 secret key | No |
| `S3_BUCKET` | S3 bucket name | No |
| `NEXT_PUBLIC_API_URL` | Frontend API URL (browser-exposed) | No |
| `NEXT_PUBLIC_WS_URL` | Frontend WebSocket URL (browser-exposed) | No |

### `.env.example` template

```ini
# Database
DATABASE_URL="postgresql://postgres:password@localhost:5432/community_forum"

# JWT
JWT_SECRET=replace-with-a-strong-random-secret

# API
PORT=3001
API_URL="http://localhost:3001"
WS_URL="http://localhost:4001"

# WebSocket
PORT=4001

# Meilisearch
MEILI_HOST="http://localhost:7700"
MEILI_NO_ANALYTICS=true

# MinIO / S3
S3_ENDPOINT="http://localhost:9000"
S3_REGION="us-east-1"
S3_ACCESS_KEY="minioadmin"
S3_SECRET_KEY="minioadmin"
S3_BUCKET="community-forum"

# Next.js
NEXT_PUBLIC_API_URL="http://localhost:3001"
NEXT_PUBLIC_WS_URL="ws://localhost:4001"
```

Do not overwrite or expose existing `.env` files containing real credentials.

## Running the Application

### Local Development (3 terminals)

From the repository root:

**Terminal 1 — Backend API:**

```powershell
npm run dev:api
```

API listens at: `http://localhost:3001`

**Terminal 2 — WebSocket service:**

```powershell
npm run dev:ws
```

WS listens at: `ws://localhost:4001`

**Terminal 3 — Frontend:**

```powershell
npm run dev:web
```

Web listens at: `http://localhost:3000`

Open `http://localhost:3000` in your browser.

### Available Scripts

| Script | Description |
|---|---|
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

### Docker (Recommended)

```powershell
docker compose -f infra/docker-compose.yml up --build
```

Access:
- Web: `http://localhost:3000`
- API: `http://localhost:3001`
- WS: `ws://localhost:4001`

## Database Design

The Prisma schema (`apps/api/prisma/schema.prisma`) defines 22 models. Key models and relationships:

### Core Models

| Model | Purpose |
|---|---|
| `User` | Accounts with roles (ADMIN/MOD/MEMBER), ban status, profile |
| `UserProfile` | Extended user profile (bio, location, website, avatar) |
| `Session` | Auth session tracking with token hash and expiry |
| `RefreshToken` | Refresh token rotation and revocation |
| `PasswordResetToken` | Password reset flow tokens |
| `Community` | Public/private communities with owners and members |
| `CommunityMember` | Community membership with roles |
| `Category` | Topic categories within communities |
| `Tag` | Post tags for filtering |
| `Post` | Forum posts with Markdown content, score, votes |
| `Comment` | Nested comments with parent/child replies |
| `Vote` | Upvote/downvote on posts and comments |
| `Bookmark` | User-saved posts |
| `Room` | Chat rooms (CHANNEL or DM type) |
| `RoomMember` | Chat room membership |
| `Message` | Chat messages (text/image/file) |
| `MessageReadReceipt` | Message read status |
| `Notification` | In-app notifications |
| `NotificationPreference` | Per-user notification toggles |
| `Flag` | Content moderation flags |
| `Report` | User/content reports |
| `ModerationAction` | Moderator/admin actions (ban, warn, delete, etc.) |
| `UserBan` | User ban records |
| `AuditLog` | System audit trail |
| `Webhook` | Registered webhook endpoints |

### Mermaid ER Diagram

```mermaid
erDiagram
    User ||--o{ Post : authors
    User ||--o{ Comment : writes
    User ||--o{ Vote : casts
    User ||--o{ Bookmark : saves
    User ||--o{ Message : sends
    User ||--o{ Notification : receives
    User ||--o{ RoomMember : joins
    User ||--o{ CommunityMember : belongs_to
    User ||--o{ Flag : reports
    User ||--o{ Session : has
    User ||--o{ RefreshToken : has

    Community ||--o{ Category : contains
    Community ||--o{ Post : hosts
    Community ||--o{ CommunityMember : has_members
    Community ||--o{ Category : categorizes

    Category ||--o{ Post : contains

    Post ||--o{ Comment : has
    Post ||--o{ Vote : receives
    Post ||--o{ Bookmark : is_bookmarked
    Post ||--o{ Flag : is_flagged
    Post }|--|| Tag : tagged_with

    Comment ||--o{ Comment : replies_to (self)
    Comment ||--o{ Vote : receives
    Comment ||--o{ Flag : is_flagged

    Room ||--o{ Message : contains
    Room ||--o{ RoomMember : has_members

    Message ||--o{ MessageReadReceipt : has_receipts
```

### Enums

| Enum | Values |
|---|---|
| `Role` | ADMIN, MOD, MEMBER |
| `VoteType` | UP, DOWN |
| `MsgType` | TEXT, IMAGE, FILE |
| `RoomType` | CHANNEL, DM |
| `FlagStatus` | PENDING, APPROVED, REJECTED |
| `ModerationActionType` | WARN, SUSPEND, BAN, UNBAN, DELETE_CONTENT, RESTORE_CONTENT |

## API Documentation

All REST endpoints are served by the NestJS API at `http://localhost:3001`. Endpoints prefixed with `JWT` require a valid Bearer access token. Endpoints prefixed with `Public` are open.

### Authentication (`/auth`)

| Method | Endpoint | Purpose | Auth |
|---|---|---|---|
| POST | `/auth/register` | Register a new user | Public |
| POST | `/auth/login` | Login and receive access + refresh tokens | Public |
| POST | `/auth/refresh` | Rotate refresh token | Public |
| POST | `/auth/logout` | Logout (revoke refresh token) | JWT |
| POST | `/auth/logout-all` | Logout from all sessions | JWT |
| GET | `/auth/me` | Get current user profile | JWT |
| POST | `/auth/forgot-password` | Request password reset | Public |
| POST | `/auth/reset-password` | Reset password with token | Public |
| POST | `/auth/change-password` | Change authenticated user's password | JWT |

### Posts (`/posts`)

| Method | Endpoint | Purpose | Auth |
|---|---|---|---|
| GET | `/posts` | List posts (query: page, take, tag) | Public |
| GET | `/posts/:id` | Get a single post | Public |
| POST | `/posts` | Create a post | JWT |
| POST | `/posts/:id/vote` | Upvote/downvote a post | JWT |

### Comments (`/comments`)

| Method | Endpoint | Purpose | Auth |
|---|---|---|---|
| GET | `/comments/post/:postId` | List comments for a post | Public |
| POST | `/comments` | Create a comment (body: postId, contentMd, parentId?) | JWT |
| POST | `/comments/:id/vote` | Upvote/downvote a comment | JWT |

### Communities (`/communities`)

| Method | Endpoint | Purpose | Auth |
|---|---|---|---|
| GET | `/communities` | List communities | Public |
| GET | `/communities/:slug` | Get a community | Public |
| POST | `/communities` | Create a community | JWT |
| POST | `/communities/:id/join` | Join a community | JWT |
| POST | `/communities/:id/leave` | Leave a community | JWT |

### Tags (`/tags`)

| Method | Endpoint | Purpose | Auth |
|---|---|---|---|
| GET | `/tags` | List tags | Public |
| POST | `/tags` | Create a tag | JWT (ADMIN/MOD) |

### Bookmarks (`/bookmarks`)

| Method | Endpoint | Purpose | Auth |
|---|---|---|---|
| GET | `/bookmarks` | List user's bookmarks | JWT |
| POST | `/bookmarks/:postId` | Bookmark a post | JWT |
| DELETE | `/bookmarks/:postId` | Remove a bookmark | JWT |

### Categories (`/categories`)

| Method | Endpoint | Purpose | Auth |
|---|---|---|---|
| GET | `/categories` | List categories | Public |
| POST | `/categories` | Create a category | JWT (ADMIN/MOD) |
| PATCH | `/categories/:id` | Update a category | JWT (ADMIN/MOD) |
| DELETE | `/categories/:id` | Delete a category | JWT (ADMIN) |

### Users (`/users`)

| Method | Endpoint | Purpose | Auth |
|---|---|---|---|
| GET | `/users` | List all users | JWT (ADMIN) |
| GET | `/users/me` | Get current user with profile | JWT |
| PATCH | `/users/me/profile` | Update profile | JWT |
| PATCH | `/users/:id/role` | Update user role | JWT (ADMIN) |
| POST | `/users/:id/ban` | Ban a user | JWT (ADMIN/MOD) |
| POST | `/users/:id/unban` | Unban a user | JWT (ADMIN/MOD) |

### Chat (`/chat`)

| Method | Endpoint | Purpose | Auth |
|---|---|---|---|
| GET | `/chat/rooms` | List chat rooms | JWT |
| GET | `/chat/rooms/:id` | Get a room | JWT |
| POST | `/chat/rooms` | Create a room | JWT |
| POST | `/chat/rooms/:id/messages` | Send a message | JWT |
| GET | `/chat/rooms/:id/messages` | Get messages (cursor pagination) | JWT |
| POST | `/chat/messages/:id/read` | Mark message as read | JWT |
| GET | `/chat/unread-count` | Get unread message count | JWT |

### Notifications (`/notifications`)

| Method | Endpoint | Purpose | Auth |
|---|---|---|---|
| GET | `/notifications` | List user notifications | JWT |
| PATCH | `/notifications/:id/seen` | Mark notification as seen | JWT |
| PATCH | `/notifications/seen/all` | Mark all notifications as seen | JWT |

### Search (`/search`)

| Method | Endpoint | Purpose | Auth |
|---|---|---|---|
| GET | `/search/posts` | Search posts (query: q) | JWT |

### Moderation (`/moderation`)

| Method | Endpoint | Purpose | Auth |
|---|---|---|---|
| POST | `/moderation/flag` | Flag a post or comment | JWT |
| GET | `/moderation/queue` | Moderation queue | JWT (MOD/ADMIN) |
| POST | `/moderation/resolve/:id` | Resolve a flag | JWT (MOD/ADMIN) |

### Uploads (`/uploads`)

| Method | Endpoint | Purpose | Auth |
|---|---|---|---|
| POST | `/uploads/url` | Get a signed upload URL | JWT |
| GET | `/uploads/url/:key` | Get a file URL | JWT |

### Analytics (`/analytics`)

| Method | Endpoint | Purpose | Auth |
|---|---|---|---|
| GET | `/analytics/stats` | Platform statistics | JWT (ADMIN/MOD) |
| GET | `/analytics/user-growth` | User growth metrics | JWT (ADMIN/MOD) |
| GET | `/analytics/post-activity` | Post activity metrics | JWT (ADMIN/MOD) |

### Jobs (`/jobs`)

| Method | Endpoint | Purpose | Auth |
|---|---|---|---|
| POST | `/jobs/digest/schedule` | Schedule daily digest | JWT (ADMIN) |
| POST | `/jobs/digest/send/:userId` | Send digest to user | JWT (ADMIN) |

### Webhooks (`/webhooks`)

| Method | Endpoint | Purpose | Auth |
|---|---|---|---|
| POST | `/webhooks` | Register a webhook | JWT (ADMIN) |
| GET | `/webhooks` | List webhooks | JWT (ADMIN) |

### Health (`/health`)

| Method | Endpoint | Purpose | Auth |
|---|---|---|---|
| GET | `/health` | Health check | Public |

### Request Body Examples

**Register:**
```json
{
  "email": "user@example.com",
  "password": "password123",
  "name": "User Name"
}
```

**Login:**
```json
{
  "email": "user@example.com",
  "password": "password123"
}
```

**Create Post:**
```json
{
  "title": "Discussion title",
  "contentMd": "# Hello World\nThis is a post.",
  "categoryId": "clx...",
  "communityId": "clx...",
  "tagIds": ["clx..."]
}
```

**Create Comment:**
```json
{
  "postId": "clx...",
  "contentMd": "Great point!",
  "parentId": "clx..."
}
```

**Vote on Post:**
```json
{
  "type": "UP"
}
```

**Send Chat Message:**
```json
{
  "authorId": "clx...",
  "text": "Hello everyone",
  "type": "TEXT"
}
```

## Real-Time Communication

### WebSocket Implementation

The WebSocket service (`apps/ws/server.ts`) is a standalone Socket.IO server running on port 4001. It uses Socket.IO's default in-memory adapter (no Redis), making it suitable for single-instance deployments.

### Authentication

Clients must pass a JWT in the connection auth or query parameters:

```js
const socket = io("ws://localhost:4001", {
  auth: { token: "<access_token>" }
});
```

The server verifies the token using `JWT_SECRET` and attaches the `userId` and `role` to the socket. Invalid or missing tokens reject the connection.

### Connection Events

| Client Event | Server Event | Description |
|---|---|---|
| `room:join` | `presence:user-joined`, `presence:list` | Join a chat room and receive presence list |
| `room:leave` | `presence:user-left` | Leave a chat room |
| `presence:join` | `presence:list` | Request current presence in a room |
| `typing` | `typing` | Broadcast typing indicator to room |
| `message:send` | `message:new` | Send and broadcast a message |
| `message:read` | `message:read` | Broadcast read receipt |
| `disconnect` | `presence:user-left` | Clean up presence on disconnect |

### Message Flow

1. Client emits `message:send` with `{ roomId, text, type?, fileUrl? }`.
2. WS persists the message to the API (`POST /chat/rooms/:id/messages`).
3. WS broadcasts `message:new` to all clients in the room.
4. Messages support `TEXT`, `IMAGE`, and `FILE` types.

### Presence Tracking

Online users are tracked in-memory per room. On `room:join`, the user is added to the room's presence set and a `presence:user-joined` event is emitted. On disconnect, the user is removed from all rooms.

**Limitation:** Presence is stored in memory only; scaling to multiple WS instances requires a Redis adapter or shared store.

### Chat Room Functionality

- Rooms are of type `CHANNEL` (public) or `DM` (direct message).
- Rooms and memberships are persisted in PostgreSQL via the API.
- The WS server fetches room/message state from the API when persisting messages.

## Screenshots

No screenshot images exist in the repository. The following placeholders are provided for future use:

| Page | Placeholder |
|---|---|
| Home page | `![Home page](./screenshots/home.png)` |
| Login and registration | `![Login](./screenshots/login.png)` |
| Discussion feed | `![Discussion feed](./screenshots/feed.png)` |
| Post creation | `![Post creation](./screenshots/new-post.png)` |
| Community page | `![Community](./screenshots/community.png)` |
| Real-time chat | `![Chat](./screenshots/chat.png)` |

Add screenshots to a `screenshots/` directory at the repository root and update the paths above.

## Testing and Validation

### Test Scripts

| Script | Command | Description |
|---|---|---|
| API tests | `npm run test:api` | Runs Jest with Supertest against the NestJS API |

Test files are located at `apps/api/test/`:
- `auth.test.ts` — Authentication flows
- `forum.test.ts` — Forum features (posts, comments, votes, categories, tags, search)
- `setup.ts` — Test setup utilities

### Test Coverage (documented, not independently verified)

According to the project's testing documentation, tests cover:

**Authentication:**
- Successful registration
- Duplicate email rejection
- Successful login
- Invalid login rejection
- Access token validation
- Refresh token rotation
- Logout

**Forum:**
- List posts
- Create post
- Vote on post
- Create comment
- List categories/tags
- Search posts

### Running Tests

Requires PostgreSQL running and the schema pushed:

```powershell
npm run db:push
npm run test:api
```

### Building

```powershell
npm run build:api   # NestJS build
npm run build:ws    # WebSocket build (tsc)
npm run build:web   # Next.js build
```

> Test coverage has not been independently executed in this session. E2E/Playwright tests are referenced in documentation but are not present in the repository.

## Security Considerations

### Implemented Security Features

| Feature | Implementation |
|---|---|
| JWT authentication | Access tokens signed with `JWT_SECRET`; refresh tokens for rotation |
| Password hashing | `bcryptjs` with salt rounds (10) |
| Protected routes | `JwtAuthGuard` on mutating and user-specific endpoints |
| Role-based access | `RolesGuard` with ADMIN/MOD/MEMBER roles on admin endpoints |
| Input validation | NestJS `ValidationPipe` with `whitelist` and `forbidNonWhitelisted`; class-validator DTOs |
| Security headers | `helmet` middleware on the API |
| CORS configuration | Restricted origins (`localhost:3000`, `localhost:3001`) with credentials |
| Rate limiting | `express-rate-limit` on the API |
| Session tracking | `Session` and `RefreshToken` models with expiry and revocation |
| Token refresh rotation | Refresh tokens rotated on use; old tokens revoked |
| Environment protection | Secrets loaded via `.env`; `.env` files are gitignored |
| Public endpoint decoration | `@Public()` decorator explicitly marks unauthenticated routes |

### Not Implemented / Limitations

- No Redis adapter for WebSocket scaling (in-memory only)
- No OAuth/social login
- No two-factor authentication (2FA)
- No email verification flow
- No CSRF protection beyond CORS credentials
- No API request signing beyond JWT

## Future Improvements

- Add Redis adapter for Socket.IO to support multi-instance WebSocket deployments
- Implement E2E tests with Playwright
- Add email verification and two-factor authentication
- Add OAuth providers (Google, GitHub)
- Add image upload directly to posts and comments
- Add real-time notifications via WebSocket (currently API-only)
- Add pagination with cursors across all list endpoints
- Add content search with Meilisearch integration (currently PostgreSQL-based)
- Add dark mode persistence and theme switching
- Add CI/CD pipeline with GitHub Actions
- Add API documentation with Swagger/OpenAPI
- Add Docker multi-stage builds and production deployment guide

## Learning Outcomes

This project demonstrates the following full-stack development concepts:

- **Monorepo architecture** with independent workspaces for API, frontend, and WebSocket services
- **Next.js App Router** with server and client components, layout nesting, and route groups
- **NestJS** modular backend with controllers, services, guards, and DTO validation
- **JWT authentication** with access token + refresh token rotation and session persistence
- **Role-based access control** (ADMIN/MOD/MEMBER) with route guards
- **Prisma ORM** data modeling with relational tables, enums, and cascading relations
- **PostgreSQL** as the primary database and job queue (pg-boss)
- **Socket.IO** real-time communication with authentication, rooms, presence, and typing
- **Full-text search** across posts
- **Notifications** with seen/unseen state and bulk actions
- **Moderation tooling** with flags, queues, bans, and audit logging
- **File uploads** with signed URLs to S3/MinIO-compatible storage
- **Docker Compose** multi-service orchestration with health checks
- **Environment-based configuration** with `.env` templates and secrets management
- **Testing** with Jest and Supertest for API integration

## Author

**Ayush Kumar Dubey**

GitHub: https://github.com/ayushkrdubey-23

## Acknowledgement

Special thanks to Mr. Umesh Yadav Sir for his valuable guidance, mentorship, and support through IIP in collaboration with eDC, IIT Delhi.

## License

No LICENSE file was found in this repository. By default, all rights are reserved and the project is not licensed for public reuse unless a license is added. Please add a `LICENSE` file to clarify the terms of use.
