# 06. Database Design

## Entity Relationship Diagram

```
User 1──< Post 1──< Comment
User 1──< Comment
User 1──< Vote >──< Post
User 1──< Vote >──< Comment
User 1──< Bookmark >──< Post
User 1──< Message
User 1──< RoomMember >──< Room
Room 1──< Message
User 1──< Notification
User 1──< Flag
User 1──< Report
User 1──< ModerationAction
User 1──< UserBan
User 1──< Session
User 1──< RefreshToken
User 1──< PasswordResetToken
Community 1──< CommunityMember
Community 1──< Category
Community 1──< Post
Category 1──< Post
Tag <──> Post (many-to-many)
Post 1──< Comment
Post 1──< Vote
Post 1──< Bookmark
Post 1──< Flag
Post 1──< Report
Comment 1──< Vote
Comment 1──< Flag
Comment 1──< Report
Message 1──< MessageReadReceipt
```

## Models

### Core Models

| Model | Description |
|-------|-------------|
| User | User accounts with roles (ADMIN, MOD, MEMBER) |
| UserProfile | Extended profile info (bio, location, website) |
| Session | Active user sessions |
| RefreshToken | JWT refresh tokens with rotation |
| PasswordResetToken | Password reset tokens |

### Community Models

| Model | Description |
|-------|-------------|
| Community | Community groups with owners and members |
| CommunityMember | Membership with roles (OWNER, MODERATOR, MEMBER) |
| Category | Post categories within communities |

### Forum Models

| Model | Description |
|-------|-------------|
| Post | Discussion posts with voting and bookmarks |
| Comment | Threaded comments with parent/child relationships |
| Tag | Tags for post categorization (many-to-many with Post) |
| Vote | Up/down votes on posts and comments |
| Bookmark | User bookmarks on posts |

### Chat Models

| Model | Description |
|-------|-------------|
| Room | Chat rooms (CHANNEL or DM type) |
| RoomMember | Room membership |
| Message | Chat messages with read receipts |
| MessageReadReceipt | Read status per user per message |

### Moderation Models

| Model | Description |
|-------|-------------|
| Flag | Content flags reported by users |
| Report | Content reports |
| ModerationAction | Moderator actions (warn, ban, etc.) |
| UserBan | User bans with expiration |
| AuditLog | System audit trail |

### Notification Models

| Model | Description |
|-------|-------------|
| Notification | User notifications |
| NotificationPreference | Per-user notification settings |

### Integration Models

| Model | Description |
|-------|-------------|
| Webhook | Webhook endpoints for integrations |

## Key Constraints

- Unique email per user
- Unique slug per community, category, tag
- Unique (roomId, userId) in RoomMember
- Unique (userId, postId) in Bookmark
- Unique (userId, postId) and (userId, commentId) in Vote
- Unique (messageId, userId) in MessageReadReceipt
- Vote targets exactly one entity (post XOR comment)
- Flag targets exactly one entity (post XOR comment)
