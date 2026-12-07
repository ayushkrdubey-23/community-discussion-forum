# 23. Admin Guide

## Access

Admin features require the ADMIN role. Moderator features require MOD or ADMIN role.

## User Management

### View Users
Navigate to `/admin/users` to see all users with their roles and ban status.

### Ban a User
1. Go to `/admin/users`
2. Click "Ban" on the user
3. Enter a reason
4. Optionally set an expiration date

### Unban a User
1. Go to `/admin/users`
2. Click "Unban" on the banned user

### Change Role
1. Go to `/admin/users`
2. Click "Change Role"
3. Enter new role (ADMIN, MOD, MEMBER)

## Moderation Queue

Navigate to `/admin/moderation` to review flagged content:
- View pending flags with reporter and target info
- Approve flags (content is actioned)
- Reject flags (flag is dismissed)

## Analytics

Navigate to `/settings` to view platform statistics:
- Total users, posts, comments, messages
- User growth over time
- Post activity trends

## Configuration

Admin settings can be configured via the API:
- Webhook registrations
- Background job scheduling
- System configuration
