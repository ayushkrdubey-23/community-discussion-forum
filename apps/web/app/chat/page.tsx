'use client';

import { useEffect, useRef, useState, useCallback } from 'react';
import { io, Socket } from 'socket.io-client';
import { Navbar } from '@/components/navbar';
import { apiFetch } from '@/lib/api';
import { useAuth } from '@/store/auth';
import { MessageSquare, User, Dot } from 'lucide-react';

const WS_URL = process.env.NEXT_PUBLIC_WS_URL || 'ws://localhost:4001';

export default function Chat() {
  const [messages, setMessages] = useState<any[]>([]);
  const [text, setText] = useState('');
  const [typingUsers, setTypingUsers] = useState<string[]>([]);
  const [presence, setPresence] = useState<string[]>([]);
  const socketRef = useRef<Socket | null>(null);
  const { user, token } = useAuth();
  const roomId = 'general';

  useEffect(() => {
    if (!user || !token) return;
    const socket = io(WS_URL, { auth: { token }, transports: ['websocket', 'polling'] });
    socketRef.current = socket;

    socket.emit('room:join', roomId);
    socket.emit('presence:join', roomId);

    socket.on('message:new', (msg: any) => setMessages((prev) => [...prev, msg]));
    socket.on('presence:user-joined', (d: any) => setPresence((prev) => [...prev, d.userId]));
    socket.on('presence:user-left', (d: any) => setPresence((prev) => prev.filter((id) => id !== d.userId)));
    socket.on('presence:list', (d: any) => setPresence(d.users));
    socket.on('typing', (d: any) => {
      if (d.userId === user.id) return;
      setTypingUsers((prev) => (d.isTyping ? [...prev, d.userId] : prev.filter((id) => id !== d.userId)));
      setTimeout(() => setTypingUsers((prev) => prev.filter((id) => id !== d.userId)), 3000);
    });

    return () => {
      socket.emit('room:leave', roomId);
      socket.disconnect();
    };
  }, [user, token]);

  const handleTyping = useCallback((isTyping: boolean) => {
    if (!socketRef.current) return;
    socketRef.current.emit('typing', { roomId, isTyping });
  }, []);

  async function send(e: React.FormEvent) {
    e.preventDefault();
    if (!text.trim() || !socketRef.current) return;
    socketRef.current.emit('message:send', { roomId, text });
    setText('');
  }

  return (
    <div className="max-w-4xl mx-auto pt-20 px-4 pb-12 h-[calc(100vh-140px)] flex flex-col">
      <Navbar />
      <div className="flex-1 flex flex-col bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-4 border-b flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-700 font-bold text-xs">
              #G
            </div>
            <div>
              <h2 className="font-bold">#general</h2>
              <div className="flex items-center gap-1 text-xs text-slate-500">
                <Dot className="w-2 h-2 bg-green-500 animate-pulse" />
                <span>{presence.length} online</span>
              </div>
            </div>
          </div>
          <div className="text-xs text-slate-400">{typingUsers.map((u) => `${u} is typing`).join(', ')}</div>
        </div>
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {messages.map((m) => (
            <div key={m.id} className={`max-w-[80%] p-3 rounded-2xl ${m.authorId === user?.id ? 'ml-auto bg-indigo-600 text-white' : 'bg-slate-100 text-slate-900'}`}>
              <div className="text-xs font-bold opacity-70">{m.authorId === user?.id ? 'You' : m.authorId}</div>
              <div className="text-sm">{m.text}</div>
              <div className="text-[10px] text-right mt-1 opacity-50">{new Date(m.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</div>
            </div>
          ))}
          {messages.length === 0 && <p className="text-slate-400 text-center mt-10">No messages yet. Start the conversation!</p>}
        </div>
        <div className="p-3 border-t flex gap-2 bg-white">
          <input
            className="flex-1 border border-slate-300 rounded-xl px-4 py-2 focus:ring-2 focus:ring-indigo-500 outline-none"
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={() => handleTyping(true)}
            onKeyUp={() => handleTyping(false)}
            placeholder="Message..."
            disabled={!user}
          />
          <button
            onClick={send}
            disabled={!user || !text.trim()}
            className="px-4 py-2 rounded-xl bg-indigo-600 text-white font-medium hover:bg-indigo-700 disabled:opacity-60"
          >
            Send
          </button>
        </div>
      </div>
    </div>
  );
}
