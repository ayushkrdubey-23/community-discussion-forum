# 14. Moderation

## Overview
Moderation tools for maintaining healthy community discourse.

## Content Flagging

### Flag Content
Users can flag posts or comments with a reason.
- One target per flag (post XOR comment)
- Status: PENDING → APPROVED/REJECTED

### Moderation Queue
Moderators and admins can view all pending flags.
- Includes reporter info, target content, reason
- Ordered by creation date (newest first)

### Resolve Flags
Moderators approve or reject flags.
- APPROVED: Content is actioned
- REJECTED: Flag is dismissed

## User Moderation

### Ban
- Ban users with reason and optional expiration
- Banned users cannot login or create content
- Audit trail via UserBan model

### Unban
- Remove ban and restore access
- Mark UserBan as inactive

### Warn/Suspend
- ModerationAction records track all actions
- Types: WARN, SUSPEND, BAN, UNBAN, DELETE_CONTENT, RESTORE_CONTENT

## Audit Log

All moderation actions are logged with:
- Actor (moderator who performed action)
- Target user/post/comment
- Action type and reason
- Timestamp and IP address

## Role-Based Access

| Role | Can Flag | Can View Queue | Can Resolve | Can Ban |
|------|----------|----------------|-------------|---------|
| MEMBER | ✅ | ❌ | ❌ | ❌ |
| MOD | ✅ | ✅ | ✅ | ✅ |
| ADMIN | ✅ | ✅ | ✅ | ✅ |
