import { Server, Socket } from 'socket.io';
import jwt from 'jsonwebtoken';
import http from 'http';

const JWT_SECRET = process.env.JWT_SECRET || 'change-me';
const API_URL = process.env.API_URL || 'http://localhost:3001';
const PORT = Number(process.env.PORT || 4001);

// In-memory presence tracking (single-instance)
// Maps roomId -> Set of userIds currently online in that room
const roomPresence = new Map<string, Set<string>>();
// Maps socketId -> { userId, rooms: string[] }
const socketUserMap = new Map<string, { userId: string; rooms: string[] }>();

const httpServer = http.createServer();
const io = new Server(httpServer, {
  cors: { origin: '*', credentials: true },
  // Default in-memory adapter (no Redis) - suitable for single-instance deployment
});

function getOnlineUsers(roomId: string): string[] {
  const users = roomPresence.get(roomId);
  return users ? Array.from(users) : [];
}

function addUserToRoom(roomId: string, userId: string) {
  if (!roomPresence.has(roomId)) {
    roomPresence.set(roomId, new Set());
  }
  roomPresence.get(roomId)!.add(userId);
}

function removeUserFromRoom(roomId: string, userId: string) {
  const users = roomPresence.get(roomId);
  if (users) {
    users.delete(userId);
    if (users.size === 0) {
      roomPresence.delete(roomId);
    }
  }
}

function removeSocketFromAllRooms(socketId: string) {
  const info = socketUserMap.get(socketId);
  if (!info) return;
  for (const roomId of info.rooms) {
    removeUserFromRoom(roomId, info.userId);
    io.to(roomId).emit('presence:user-left', { userId: info.userId, roomId });
  }
  socketUserMap.delete(socketId);
}

io.use((socket: Socket, next) => {
  const token: string = socket.handshake.auth.token || socket.handshake.query.token;
  if (!token) return next(new Error('Authentication required'));
  try {
    const payload: any = jwt.verify(token, JWT_SECRET);
    (socket as any).userId = payload.sub;
    (socket as any).user = { id: payload.sub, role: payload.role };
    next();
  } catch {
    next(new Error('Invalid token'));
  }
});

async function persistMessage(roomId: string, authorId: string, text: string, type: string = 'TEXT', fileUrl?: string) {
  try {
    const res = await fetch(`${API_URL}/chat/rooms/${roomId}/messages`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ authorId, text, type, fileUrl }),
    });
    if (res.ok) return await res.json();
  } catch (err: any) {
    console.error('Failed to persist message:', err.message);
  }
  return null;
}

io.on('connection', (socket: Socket) => {
  const userId = (socket as any).userId;
  console.log(`User connected: ${userId}`);

  socket.on('room:join', async (roomId: string) => {
    socket.join(roomId);
    addUserToRoom(roomId, userId);

    // Track socket -> rooms mapping
    const existing = socketUserMap.get(socket.id);
    const info: { userId: string; rooms: string[] } = existing || { userId, rooms: [] };
    if (!info.rooms.includes(roomId)) {
      info.rooms.push(roomId);
    }
    socketUserMap.set(socket.id, info);

    socket.to(roomId).emit('presence:user-joined', { userId, roomId });
    socket.emit('presence:list', { roomId, users: getOnlineUsers(roomId) });
  });

  socket.on('room:leave', (roomId: string) => {
    socket.leave(roomId);
    removeUserFromRoom(roomId, userId);

    const info = socketUserMap.get(socket.id);
    if (info) {
      info.rooms = info.rooms.filter((r) => r !== roomId);
    }

    socket.to(roomId).emit('presence:user-left', { userId, roomId });
  });

  socket.on('presence:join', (roomId: string) => {
    socket.join(`presence:${roomId}`);
    const clients = (io.in(roomId) as any).sockets;
    socket.to(roomId).emit('presence:list', { roomId, users: Array.from(clients) });
  });

  socket.on('typing', ({ roomId, isTyping }: { roomId: string; isTyping: boolean }) => {
    socket.to(roomId).emit('typing', { userId, isTyping, roomId });
  });

  socket.on('message:send', async ({ roomId, text, type = 'TEXT', fileUrl }: { roomId: string; text?: string; type?: string; fileUrl?: string }) => {
    const saved = await persistMessage(roomId, userId, text || '', type, fileUrl);
    const msg = saved || {
      id: crypto.randomUUID(),
      roomId,
      authorId: userId,
      text,
      type,
      fileUrl,
      createdAt: new Date().toISOString(),
    };
    io.to(roomId).emit('message:new', msg);
  });

  socket.on('message:read', ({ roomId, messageId }: { roomId: string; messageId: string }) => {
    socket.to(roomId).emit('message:read', { messageId, userId, roomId });
  });

  socket.on('disconnect', () => {
    console.log(`User disconnected: ${userId}`);
    removeSocketFromAllRooms(socket.id);
  });
});

httpServer.listen(PORT, () => {
  console.log(`WS server listening on http://localhost:${PORT}`);
});
