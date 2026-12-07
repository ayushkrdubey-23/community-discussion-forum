# 04. Technology Stack

## Frontend

| Technology | Version | Purpose |
|------------|---------|---------|
| Next.js | 15.1.0 | React framework, App Router |
| React | 19.0.0 | UI library |
| TypeScript | 5.7.0 | Type safety |
| Tailwind CSS | 4.0.0 | Styling |
| Zustand | 5.0.0 | State management |
| Socket.IO Client | 4.7.5 | Real-time client |
| TanStack Query | 5.0.0 | Server state management |
| React Hook Form | 7.50.0 | Form handling |
| Zod | 3.23.0 | Schema validation |
| Framer Motion | 11.0.0 | Animations |
| Recharts | 2.12.0 | Data visualization |
| Lucide React | 0.468.0 | Icons |

## Backend

| Technology | Version | Purpose |
|------------|---------|---------|
| NestJS | 11.0.0 | Node.js framework |
| Node.js | 24.x | Runtime |
| TypeScript | 5.7.0 | Type safety |
| Prisma ORM | 6.0.0 | Database ODM |
| PostgreSQL | 16 | Primary database |
| Passport.js | 0.7.0 | Authentication |
| JWT | - | Token-based auth |
| bcryptjs | 2.4.3 | Password hashing |
| class-validator | 0.14.1 | DTO validation |
| Helmet | 8.0.0 | Security headers |

## Real-time

| Technology | Version | Purpose |
|------------|---------|---------|
| Socket.IO | 4.7.5 | WebSocket server |

Socket.IO uses its default in-memory adapter (no Redis). Suitable for single-instance deployment.

## Search

| Technology | Version | Purpose |
|------------|---------|---------|
| PostgreSQL | 16 | Full-text search (tsvector/tsquery, GIN indexes) |

## Background Jobs

| Technology | Version | Purpose |
|------------|---------|---------|
| pg-boss | 12.x | Job queues (PostgreSQL-backed) |

pg-boss stores jobs in PostgreSQL tables and uses LISTEN/NOTIFY for coordination. No Redis required.

## Storage

| Technology | Purpose |
|------------|---------|
| MinIO / S3 | File storage |

## Testing

| Technology | Version | Purpose |
|------------|---------|---------|
| Jest | 29.7.0 | Unit testing |
| Supertest | 7.0.0 | API integration testing |
| Playwright | - | E2E testing |

## Infrastructure

| Technology | Purpose |
|------------|---------|
| Docker | Containerization |
| Docker Compose | Multi-service orchestration |
| Nginx | Reverse proxy (optional) |
