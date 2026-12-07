# 13. Search and Notifications

## Search

### Implementation
- Full-text search on posts using PostgreSQL ILIKE queries
- Meilisearch integration available for production
- Search by title and content
- Paginated results (default 25)

### Endpoint
```
GET /search/posts?q=<query>
```

### Response
Array of posts with author, category, tags, and counts.

## Notifications

### Types
| Kind | Description |
|------|-------------|
| mention | User was mentioned |
| reply | User received a reply |
| dm | Direct message received |
| system | System notification (digest, etc.) |

### Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /notifications | List user's notifications |
| PATCH | /notifications/:id/seen | Mark as seen |
| PATCH | /notifications/seen/all | Mark all as seen |

### Internal Methods

| Method | Description |
|--------|-------------|
| onMention(userId, payload) | Create mention notification |
| onReply(userId, payload) | Create reply notification |
| onDM(userId, payload) | Create DM notification |

### Preferences
Users can configure email/push notifications for mentions, replies, DMs, and digests.
