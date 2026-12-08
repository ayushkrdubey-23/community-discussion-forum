'use client';

import { useEffect, useState } from 'react';
import { apiFetch } from '@/lib/api';
import { Navbar } from '@/components/navbar';
import { useAuth } from '@/store/auth';
import { useToast } from '@/components/ui/toast-provider';
import {
  Bell,
  CheckCircle2,
  AlertCircle,
  MessageSquare,
  Share2,
  Users,
} from 'lucide-react';

const ICON_MAP: Record<string, any> = {
  mention: MessageSquare,
  reply: MessageSquare,
  dm: Share2,
  system: AlertCircle,
};

export default function Notifications() {
  const [notifications, setNotifications] = useState<any[]>([]);
const [loading, setLoading] = useState(true);
  const { toast: showToast } = useToast();

  useEffect(() => {
    loadNotifications();
  }, []);

  async function loadNotifications() {
    try {
      const data = await apiFetch('/notifications');
      setNotifications(Array.isArray(data) ? data : []);
    } catch (err) {
      showToast({ title: 'Error', message: 'Failed to load notifications', type: 'error' });
    } finally {
      setLoading(false);
    }
  }

  async function markSeen(id: string) {
    await apiFetch(`/notifications/${id}/seen`, { method: 'PATCH' });
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, seen: true } : n)));
  }

  async function markAllSeen() {
    await apiFetch('/notifications/seen/all', { method: 'PATCH' });
    setNotifications((prev) => prev.map((n) => ({ ...n, seen: true })));
  }

  const unreadCount = notifications.filter((n) => !n.seen).length;

  if (loading) {
    return (
      <div className="page-container">
        <Navbar />
        <div className="flex flex-col items-center justify-center py-20">
          <div className="w-8 h-8 animate-spin rounded-full border-2 border-indigo-600 dark:border-indigo-400 border-t-transparent" />
        </div>
      </div>
    );
  }

  return (
    <div className="page-container">
      <Navbar />
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Notifications</h1>
          {unreadCount > 0 && (
            <span className="ml-2 px-2 py-0.5 rounded-full bg-red-500 text-white text-xs font-bold">
              {unreadCount} new
            </span>
          )}
        </div>
        {notifications.length > 0 && (
          <button
            onClick={markAllSeen}
            className="px-3 py-1.5 rounded-lg text-sm font-medium text-indigo-600 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-900/20 transition-colors"
          >
            Mark all as read
          </button>
        )}
      </div>

      {notifications.length === 0 ? (
        <div className="empty-state">
          <Bell className="w-16 h-16 text-gray-300 dark:text-gray-600 mb-4" />
          <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-2">No notifications</h3>
          <p className="text-gray-500 dark:text-gray-400">You're all caught up!</p>
        </div>
      ) : (
        <div className="space-y-3">
          {notifications.map((n) => {
            const Icon = ICON_MAP[n.kind] || Bell;
            return (
              <div
                key={n.id}
                onClick={() => !n.seen && markSeen(n.id)}
                className={`card cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors ${
                  !n.seen ? 'border-indigo-200 dark:border-indigo-900/30 bg-indigo-50 dark:bg-indigo-900/10' : ''
                }`}
              >
                <div className="flex items-start gap-3 p-4">
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center mt-0.5 ${
                    !n.seen ? 'bg-indigo-600' : 'bg-gray-200 dark:bg-gray-700'
                  }`}>
                    <Icon className="w-4 h-4 ${!n.seen ? 'text-white' : 'text-gray-400 dark:text-gray-500'}" />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-sm font-semibold text-gray-900 dark:text-white">{n.kind}</span>
                      {!n.seen && <span className="text-xs font-bold bg-indigo-100 dark:bg-indigo-900 text-indigo-600 dark:text-indigo-400 px-2 py-0.5 rounded">New</span>}
                    </div>
                    <div className="text-sm text-gray-600 dark:text-gray-300">
                      {typeof n.payload === 'string' ? n.payload : JSON.stringify(n.payload || {})}
                    </div>
                    <div className="text-xs text-gray-400 dark:text-gray-500 mt-2">
                      {new Date(n.createdAt).toLocaleDateString()}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

