# 02. Requirements

## Functional Requirements

### Authentication
- User registration with email verification
- User login with JWT access + refresh tokens
- Refresh token rotation with reuse detection
- Logout and logout-all-sessions
- Forgot password and reset password
- Change password (authenticated)
- Role-based access control (ADMIN, MOD, MEMBER)

### Forum
- Create, read, update, delete posts
- Categorize posts with categories and tags
- Threaded comments with nested replies
- Upvote/downvote posts and comments
- Bookmark posts
- Pin and lock posts

### Real-time Chat
- Public channels and direct messages
- Message persistence to PostgreSQL
- Online presence tracking
- Typing indicators
- Read receipts
- Unread message counts

### Search
- Full-text search across posts
- Filter by category and tag
- Paginated results

### Notifications
- Mentions in posts and comments
- Replies to user's posts/comments
- Direct message notifications
- Read/unread state
- Notification preferences

### Moderation
- Flag content (posts, comments)
- Moderation queue for pending flags
- Approve/reject flags
- Warn, suspend, ban users
- Audit log of moderation actions

### Administration
- User management (ban, unban, role change)
- Community management
- Platform analytics
- System configuration

## Non-Functional Requirements

- **Security**: JWT authentication, bcrypt password hashing, CORS, Helmet, rate limiting
- **Scalability**: Horizontal scaling via Redis pub/sub for Socket.IO
- **Reliability**: Database transactions for atomic operations, refresh token rotation
- **Performance**: Paginated API responses, indexed database queries
