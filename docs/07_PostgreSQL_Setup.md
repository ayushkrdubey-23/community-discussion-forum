# 07. PostgreSQL Setup

## Method A: Local PostgreSQL Installation

1. Install PostgreSQL 16+
2. Open pgAdmin or use `psql`
3. Create database:
   ```sql
   CREATE DATABASE community_forum;
   ```
4. Create or identify a PostgreSQL user with a password
5. Configure `DATABASE_URL` in `apps/api/.env`:
   ```
   DATABASE_URL="postgresql://postgres:YOUR_PASSWORD@localhost:5432/community_forum"
   ```
6. Verify connection:
   ```bash
   psql -h localhost -U postgres -d community_forum
   ```
7. Run Prisma migrations:
   ```bash
   npm run db:generate
   npm run db:push
   ```
8. Seed development data:
   ```bash
   npm run db:seed
   ```

## Method B: Docker PostgreSQL

1. Start all services:
   ```bash
   docker compose -f infra/docker-compose.yml up -d db meili minio
   ```
2. Verify PostgreSQL is healthy:
   ```bash
   docker compose logs db
   ```
3. Run Prisma commands:
   ```bash
   npm run db:generate
   npm run db:push
   npm run db:seed
   ```

## Prisma Commands

| Command | Description |
|---------|-------------|
| `npm run db:generate` | Generate Prisma Client |
| `npm run db:push` | Push schema to database (development) |
| `npm run db:migrate dev --name init` | Create migration |
| `npm run db:migrate deploy` | Deploy migrations (production) |
| `npm run db:seed` | Seed development data |
| `npm run db:studio` | Open Prisma Studio |

## Seed Credentials

| Email | Password | Role |
|-------|----------|------|
| admin@example.com | password123 | ADMIN |
| mod@example.com | password123 | MOD |
| member@example.com | password123 | MEMBER |

## pg-boss Job Tables

pg-boss automatically creates its own job management tables in PostgreSQL on first startup. No additional migration is required.
