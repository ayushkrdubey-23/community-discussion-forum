import { Server, Socket } from 'socket.io';
import { createAdapter } from '@socket.io/redis-adapter';
import { Redis } from 'ioredis';
import jwt from 'jsonwebtoken';
import http from 'http';

const JWT_SECRET = process.env.JWT_SECRET || 'change-me';
const REDIS_URL = process.env.REDIS_URL || 'redis://localhost:6379';
const API_URL = process.env.API_URL || 'http://localhost:3001';
const PORT = Number(process.env.PORT || 4001);

const httpServer = http.createServer();
const io = new Server(httpServer, {
  cors: { origin: '*', credentials: true },
});

const pub = new Redis(REDIS_URL);
const sub = pub.duplicate();
io.adapter(createAdapter(pub, sub as any));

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
    socket.to(roomId).emit('presence:user-joined', { userId, roomId });
  });

  socket.on('room:leave', (roomId: string) => {
    socket.leave(roomId);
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
  });
});

pub.on('connect', () => console.log('Redis adapter connected'));

httpServer.listen(PORT, () => {
  console.log(`WS server listening on http://localhost:${PORT}`);
});
