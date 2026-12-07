# 15. Background Jobs

## Overview
Background job processing with pg-boss (PostgreSQL-backed job queue).

pg-boss stores job records in PostgreSQL tables and uses PostgreSQL LISTEN/NOTIFY for job coordination. No Redis is required.

## Queues

### Digest Queue
- Job: `daily-digest`
- Schedule: Cron `0 9 * * *` (9 AM daily)
- Processing: Gathers top posts from last 24 hours, sends digest notifications to users with emailDigest enabled

## Workers

### DigestWorker
Processes `daily-digest` jobs:
1. Fetches all non-banned MEMBER users with digest notifications enabled
2. For each user, gathers top 10 posts from last 24 hours
3. Creates a system notification for each user
4. Logs processing results

## Job Scheduling

```typescript
await boss.send('daily-digest', {}, { repeat: { cron: '0 9 * * *' } });
```

## Failed Jobs

pg-boss automatically retries failed jobs with exponential backoff. Failed jobs are stored in PostgreSQL and can be inspected via the pg-boss API or direct database queries.

## Email Service
Email sending is abstracted via `EmailService`. Currently logs to console. Integrate with SMTP/SendGrid/SES for production.

## Advantages of pg-boss over Redis-based queues

- Single database (PostgreSQL) for both business data and job queue
- No additional infrastructure service to manage
- Job durability through PostgreSQL transactions
- Automatic table creation on startup
