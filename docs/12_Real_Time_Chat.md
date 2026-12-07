# 12. Real-Time Chat

## Overview
Real-time chat powered by Socket.IO with Redis adapter for horizontal scaling.

## WebSocket Events

### Client → Server

| Event | Description | Payload |
|-------|-------------|---------|
| `room:join` | Join a chat room | `{ roomId: string }` |
| `room:leave` | Leave a chat room | `{ roomId: string }` |
| `presence:join` | Join presence tracking | `{ roomId: string }` |
| `typing` | Typing indicator | `{ roomId, isTyping }` |
| `message:send` | Send a message | `{ roomId, text, type?, fileUrl? }` |
| `message:read` | Mark message as read | `{ roomId, messageId }` |

### Server → Client

| Event | Description | Payload |
|-------|-------------|---------|
| `message:new` | New message received | Message object |
| `presence:user-joined` | User joined room | `{ userId, roomId }` |
| `presence:user-left` | User left room | `{ userId, roomId }` |
| `presence:list` | Current room users | `{ roomId, users: string[] }` |
| `typing` | User typing status | `{ userId, isTyping, roomId }` |
| `message:read` | Message read receipt | `{ messageId, userId, roomId }` |

## Authentication

Connections require a valid JWT in `auth.token`. The token is verified and userId is attached to the socket. Invalid tokens are rejected.

## Message Persistence

Messages are persisted to PostgreSQL via API calls from the WS server. Each message includes:
- id, roomId, authorId, text, type, fileUrl, createdAt, updatedAt

## Direct Messages

DMs are rooms with kind "DM" containing exactly 2 members. Created via API then joined via WebSocket.

## Presence

Tracks online users per room using Socket.IO rooms. Presence list is broadcast when users join/leave.
