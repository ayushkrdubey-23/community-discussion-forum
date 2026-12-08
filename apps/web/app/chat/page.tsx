'use client';

import { useEffect, useRef, useState, useCallback } from 'react';
import { io, Socket } from 'socket.io-client';
import { Navbar } from '@/components/navbar';
import { apiFetch } from '@/lib/api';
import { useAuth } from '@/store/auth';
import { useToast } from '@/components/ui/toast-provider';
import {
  MessageSquare,
  User,
  Dot,
  Search as SearchIcon,
} from 'lucide-react';

const WS_URL = process.env.NEXT_PUBLIC_WS_URL || 'ws://localhost:4001';

interface ChatMessage {
  id: string;
  roomId: string;
  authorId: string;
  author: { id: string; name: string; avatarUrl?: string | null };
  text: string;
  type: 'TEXT' | 'IMAGE' | 'FILE';
  fileUrl?: string;
  createdAt: string;
}

export default function Chat() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [text, setText] = useState('');
  const [typingUsers, setTypingUsers] = useState<string[]>([]);
  const [presence, setPresence] = useState<string[]>([]);
  const [roomMessages, setRoomMessages] = useState<ChatMessage[]>([]);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const socketRef = useRef<Socket | null>(null);
  const { user, token } = useAuth();
  const { toast } = useToast();
  const roomId = 'general';

  useEffect(() => {
    if (!user || !token) return;
    const socket = io(WS_URL, { auth: { token }, transports: ['websocket', 'polling'] });
    socketRef.current = socket;

    socket.emit('room:join', roomId);
    socket.emit('presence:join', roomId);

    socket.on('message:new', (msg: any) => {
      setMessages((prev) => [...prev, msg]);
      setRoomMessages((prev) => [...prev, msg]);
    });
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
  }, [user, token, toast]);

  useEffect(() => {
    loadMessages();
  }, []);

  async function loadMessages() {
    setLoadingMessages(true);
    try {
      const data = await apiFetch(`/chat/rooms/${roomId}/messages`);
      const msgs = Array.isArray(data) ? data : data.messages || [];
      setRoomMessages(msgs);
      setMessages(msgs);
    } catch (err) {
      toast({ title: 'Error', message: 'Failed to load messages', type: 'error' });
    } finally {
      setLoadingMessages(false);
    }
  }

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
    <div className="page-container h-screen">
      <Navbar />
      <div className="flex-1 flex flex-col h-[calc(100vh-7rem)] overflow-hidden">
        {/* Header */}
        <div className="p-4 border-b border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-indigo-100 dark:bg-indigo-900 flex items-center justify-center text-indigo-600 dark:text-indigo-400 font-bold text-xs">
              #G
            </div>
            <div>
              <h2 className="font-bold text-gray-900 dark:text-white">#general</h2>
              <div className="flex items-center gap-1 text-xs text-gray-500 dark:text-gray-400">
                <Dot className="w-2 h-2 bg-green-500 animate-pulse" />
                <span>{presence.length} online</span>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <SearchIcon className="w-4 h-4 text-gray-400" />
          </div>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {loadingMessages ? (
            <div className="flex flex-col items-center justify-center py-20">
              <div className="w-8 h-8 animate-spin rounded-full border-2 border-indigo-600 border-t-transparent" />
            </div>
          ) : messages.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 text-center">
              <MessageSquare className="w-12 h-12 text-gray-300 dark:text-gray-600 mb-3" />
              <p className="text-gray-500 dark:text-gray-400">No messages yet. Start the conversation!</p>
            </div>
          ) : (
            messages.map((m) => (
              <div
                key={m.id}
                className={`max-w-[80%] p-3 rounded-xl ${
                  m.authorId === user?.id
                    ? 'ml-auto bg-indigo-600 text-white'
                    : 'bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-white'
                }`}
              >
                <div className="flex items-center gap-1 mb-1">
                  <span className={`text-xs font-bold opacity-80 ${
                    m.authorId === user?.id ? '' : 'text-gray-500 dark:text-gray-400'
                  }`}>
                    {m.authorId === user?.id ? 'You' : m.author.name || m.authorId}
                  </span>
                </div>
                <div className="text-sm">{m.text}</div>
                <div className="text-[10px] text-right mt-1 opacity-50">
                  {new Date(m.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </div>
              </div>
            ))
          )}
        </div>

        {/* Input */}
        <div className="p-3 border-t border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 flex gap-2">
          <div className="relative flex-1">
            <input
              className="input pl-10"
              value={text}
              onChange={(e) => setText(e.target.value)}
              onKeyDown={() => handleTyping(true)}
              onKeyUp={() => handleTyping(false)}
              placeholder="Message..."
              disabled={!user}
            />
            <div className="absolute left-3 top-3 text-gray-400">
              <MessageSquare className="w-4 h-4" />
            </div>
          </div>
          <button
            onClick={send}
            disabled={!user || !text.trim()}
            className="btn-primary px-4"
          >
            Send
          </button>
        </div>
      </div>
    </div>
  );
}
