# 08. Prisma ORM

## Configuration

The Prisma schema is located at `apps/api/prisma/schema.prisma`.

### Provider
- PostgreSQL provider
- Prisma Client generator

### Key Features Used

- Enums for Role, VoteType, MsgType, RoomType, FlagStatus, ModerationActionType
- @unique constraints for email, slug, (roomId,userId), (userId,postId)
- @@index for query performance on foreign keys
- @default(cuid()) for IDs
- @default(now()) and @updatedAt for timestamps
- Optional relations with `String?`
- Cascading deletes where appropriate

## Workflow

1. Edit `schema.prisma`
2. Run `npm run db:generate` to update Prisma Client
3. Run `npm run db:push` to sync schema to database
4. Or create migration: `npm run db:migrate dev --name <name>`
5. Run `npm run db:studio` to visually inspect data

## Service Layer

The `PrismaService` extends `PrismaClient` and implements `OnModuleInit`/`OnModuleDestroy` for proper connection lifecycle management. It is declared `@Global()` so all modules can inject it without importing `PrismaModule`.
