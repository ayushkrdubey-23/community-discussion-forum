# 10. API Documentation

## Base URL
```
http://localhost:3001
```

## Authentication

### POST /auth/register
Register a new user.
Body: `{ name, email, password, confirmPassword }`
Response: `{ accessToken, refreshToken, user }`

### POST /auth/login
Authenticate and get tokens.
Body: `{ email, password }`
Response: `{ accessToken, refreshToken, user }`

### POST /auth/refresh
Rotate refresh token.
Body: `{ refreshToken }`
Response: `{ accessToken, refreshToken, user }`

### POST /auth/logout
Logout current session.
Headers: `Authorization: Bearer <token>`
Body: `{ refreshToken? }`

### POST /auth/logout-all
Revoke all user sessions.
Headers: `Authorization: Bearer <token>`

### GET /auth/me
Get current user profile.
Headers: `Authorization: Bearer <token>`

### POST /auth/forgot-password
Request password reset.
Body: `{ email }`

### POST /auth/reset-password
Reset password with token.
Body: `{ token, password }`

### POST /auth/change-password
Change password (authenticated).
Headers: `Authorization: Bearer <token>`
Body: `{ oldPassword, newPassword }`

## Posts

### GET /posts
List posts with pagination. Query: `?page=1&take=20&tag=slug`

### GET /posts/:id
Get single post with comments and votes.

### POST /posts
Create post (auth required).
Body: `{ title, contentMd, categoryId, tagIds? }`

### POST /posts/:id/vote
Vote on post (auth required).
Body: `{ type: "UP" | "DOWN" }`

## Comments

### GET /comments/post/:postId
List top-level comments for a post.

### POST /comments
Create comment (auth required).
Body: `{ postId, contentMd, parentId? }`

### POST /comments/:id/vote
Vote on comment (auth required).
Body: `{ type: "UP" | "DOWN" }`

## Bookmarks

### GET /bookmarks
List user's bookmarks (auth required).

### POST /bookmarks/:postId
Bookmark a post (auth required).

### DELETE /bookmarks/:postId
Remove bookmark (auth required).

## Categories

### GET /categories
List all categories.

### POST /categories
Create category (ADMIN/MOD only).

### PATCH /categories/:id
Update category (ADMIN/MOD only).

### DELETE /categories/:id
Delete category (ADMIN only).

## Tags

### GET /tags
List all tags.

### POST /tags
Create tag (ADMIN/MOD only).

## Communities

### GET /communities
List all communities.

### GET /communities/:slug
Get community details with members.

### POST /communities
Create community (auth required).

### POST /communities/:id/join
Join community (auth required).

### POST /communities/:id/leave
Leave community (auth required).

## Chat

### GET /chat/rooms
List user's rooms (auth required).

### GET /chat/rooms/:id
Get room details with messages.

### POST /chat/rooms
Create room (auth required).
Body: `{ name, kind: "CHANNEL"|"DM", userIds: [] }`

### GET /chat/rooms/:id/messages
Get room messages with pagination.

### POST /chat/rooms/:id/messages
Create message (auth required).

### POST /chat/messages/:id/read
Mark message as read (auth required).

### GET /chat/unread-count
Get unread message count (auth required).

## Search

### GET /search/posts?q=
Search posts by title or content (auth required).

## Notifications

### GET /notifications
List user's notifications (auth required).

### PATCH /notifications/:id/seen
Mark notification as seen (auth required).

### PATCH /notifications/seen/all
Mark all notifications as seen (auth required).

## Moderation

### POST /moderation/flag
Flag content (auth required).
Body: `{ postId?: string, commentId?: string, reason: string }`

### GET /moderation/queue
Get pending flags (MOD/ADMIN only).

### POST /moderation/resolve/:id
Resolve flag (MOD/ADMIN only).
Body: `{ status: "APPROVED" | "REJECTED" }`

## Users

### GET /users
List all users (ADMIN only).

### GET /users/me
Get current user with profile (auth required).

### PATCH /users/me/profile
Update profile (auth required).
Body: `{ bio?, location?, website?, avatarUrl? }`

### PATCH /users/:id/role
Change user role (ADMIN only).

### POST /users/:id/ban
Ban user (ADMIN/MOD only).

### POST /users/:id/unban
Unban user (ADMIN/MOD only).

## Uploads

### POST /uploads/url
Get signed upload URL (auth required).
Body: `{ fileName, contentType }`

### GET /uploads/url/:key
Get signed download URL (auth required).

## Analytics

### GET /analytics/stats
Get platform stats (ADMIN/MOD only).

### GET /analytics/user-growth
Get user growth data (ADMIN/MOD only).

### GET /analytics/post-activity
Get post activity data (ADMIN/MOD only).

## Webhooks

### POST /webhooks
Register webhook (ADMIN only).

### GET /webhooks
List webhooks (ADMIN only).

## Health

### GET /health
Health check (auth required).
