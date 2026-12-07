# 09. Authentication and JWT

## Authentication Lifecycle

### Registration
1. Client sends `POST /auth/register` with name, email, password, confirmPassword
2. Server validates input, checks for duplicate email
3. Password is hashed with bcrypt (10 rounds)
4. User is created with MEMBER role
5. UserProfile and NotificationPreference records are created
6. Access token + refresh token are generated and returned

### Login
1. Client sends `POST /auth/login` with email and password
2. Server finds user by email, verifies password with bcrypt
3. Checks account is not banned
4. Creates Session record in PostgreSQL
5. Generates access token (15 min expiry) and refresh token (7 day expiry)
6. Stores refresh token hash in PostgreSQL
7. Returns tokens and user profile

### Access Token
- Contains: sub (user ID), role, type ("access"), sessionId
- Expiration: 15 minutes
- Sent as Bearer token in Authorization header

### Refresh Token
- Contains: sub (user ID), role, type ("refresh")
- Expiration: 7 days
- Stored as hash in PostgreSQL
- Rotation: On each refresh, old token is revoked, new token issued
- Reuse detection: If a revoked token is used, all user sessions are revoked

## Logout

- `POST /auth/logout`: Revokes current refresh token and expires session
- `POST /auth/logout-all`: Revokes all refresh tokens and expires all sessions for user

## Password Management

- `POST /auth/forgot-password`: Generates reset token, stores hash with 1-hour expiry
- `POST /auth/reset-password`: Validates token, updates password, revokes all sessions
- `POST /auth/change-password`: Authenticated, verifies old password, updates and revokes sessions

## Frontend Auth

- Access token stored in localStorage (`forum_token`)
- Refresh token stored in localStorage (`forum_refresh_token`)
- Automatic token refresh on 401 responses
- Zustand store (`useAuth`) manages auth state across sessions
- Protected routes redirect to /login if unauthenticated

## WebSocket Authentication

- Socket.IO connections authenticated via JWT in `auth.token`
- Token verified on connection, userId attached to socket
- Invalid/expired tokens rejected
