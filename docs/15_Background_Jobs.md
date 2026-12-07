# 15. Background Jobs

## Overview
Background job processing with BullMQ and Redis.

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
await digestQueue.add('daily-digest', {}, { repeat: { pattern: '0 9 * * *' } });
```

## Failed Jobs
BullMQ automatically retries failed jobs with exponential backoff. Failed jobs can be inspected and retried via BullMQ UI.

## Email Service
Email sending is abstracted via `EmailService`. Currently logs to console. Integrate with SMTP/SendGrid/SES for production.
