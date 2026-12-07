'use client';

import { useEffect, useState } from 'react';
import { apiFetch } from '@/lib/api';
import { Navbar } from '@/components/navbar';
import { useAuth } from '@/store/auth';
import { Bell, X, CheckCircle2 } from 'lucide-react';

export default function Notifications() {
  const [notifications, setNotifications] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  useEffect(() => {
    apiFetch('/notifications').then((data: any) => {
      setNotifications(data);
      setLoading(false);
    });
  }, []);

  async function markSeen(id: string) {
    await apiFetch(`/notifications/${id}/seen`, { method: 'PATCH' });
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, seen: true } : n)));
  }

  async function markAllSeen() {
    await apiFetch('/notifications/seen/all', { method: 'PATCH' });
    setNotifications((prev) => prev.map((n) => ({ ...n, seen: true })));
  }

  return (
    <div className="max-w-3xl mx-auto pt-20 px-4 pb-12">
      <Navbar />
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">Notifications</h1>
        <button
          onClick={markAllSeen}
          className="px-3 py-1.5 rounded-lg text-sm text-indigo-600 hover:bg-indigo-50"
        >
          Mark all as read
        </button>
      </div>

      {loading ? (
        <p className="text-slate-500">Loading...</p>
      ) : notifications.length === 0 ? (
        <div className="text-center py-20 text-slate-500">
          <Bell className="w-12 h-12 mx-auto mb-4 opacity-50" />
          <p>No notifications yet.</p>
        </div>
      ) : (
        <div className="space-y-2">
          {notifications.map((n) => (
            <div
              key={n.id}
              onClick={() => !n.seen && markSeen(n.id)}
              className={`p-4 rounded-xl border border-slate-200 bg-white cursor-pointer hover:bg-slate-50 transition ${!n.seen ? 'border-indigo-200 bg-indigo-50' : ''}`}
            >
              <div className="flex items-start gap-3">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center mt-1 ${!n.seen ? 'bg-indigo-600' : 'bg-slate-200'}`}>
                  {!n.seen ? <Bell className="w-4 h-4 text-white" /> : <CheckCircle2 className="w-4 h-4 text-slate-400" />}
                </div>
                <div className="flex-1">
                  <div className="text-sm font-semibold text-slate-900">{n.kind}</div>
                  <div className="text-sm text-slate-600 mt-1">{JSON.stringify(n.payload || {})}</div>
                  <div className="text-xs text-slate-400 mt-2">{new Date(n.createdAt).toLocaleDateString()}</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
