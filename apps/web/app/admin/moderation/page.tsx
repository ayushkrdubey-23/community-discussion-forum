'use client';

import { useEffect, useState } from 'react';
import { apiFetch } from '@/lib/api';
import { Navbar } from '@/components/navbar';
import { useAuth } from '@/store/auth';
import { Flag, CheckCircle2, XCircle } from 'lucide-react';

export default function AdminModeration() {
  const [flags, setFlags] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  if (user?.role !== 'ADMIN' && user?.role !== 'MOD') {
    return (
      <div className="max-w-xl mx-auto pt-20 px-4">
        <Navbar />
        <div className="bg-white p-8 rounded-2xl border border-slate-200 shadow-sm text-center">
          <h1 className="text-xl font-bold">Access Denied</h1>
          <p className="text-slate-600">Moderator access required.</p>
        </div>
      </div>
    );
  }

  useEffect(() => {
    apiFetch('/moderation/queue').then((data: any) => {
      setFlags(data);
      setLoading(false);
    });
  }, []);

  async function resolveFlag(id: string, status: 'APPROVED' | 'REJECTED') {
    await apiFetch(`/moderation/resolve/${id}`, { method: 'POST', body: JSON.stringify({ status }) });
    setFlags((prev) => prev.map((f) => f.id === id ? { ...f, status } : f));
  }

  return (
    <div className="max-w-4xl mx-auto pt-20 px-4 pb-12">
      <Navbar />
      <h1 className="text-2xl font-bold mb-6">Moderation Queue</h1>

      {loading ? (
        <p className="text-slate-500">Loading...</p>
      ) : flags.length === 0 ? (
        <div className="text-center py-20 text-slate-500">
          <CheckCircle2 className="w-12 h-12 mx-auto mb-4 text-green-500 opacity-50" />
          <p>No pending flags.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {flags.map((f) => (
            <div key={f.id} className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
              <div className="flex items-start justify-between mb-2">
                <div>
                  <p className="text-sm font-medium">{f.reason}</p>
                  <p className="text-xs text-slate-500">Reported by {f.reporter.name}</p>
                </div>
                <span className="px-2 py-0.5 rounded text-xs font-medium bg-yellow-100 text-yellow-700">Pending</span>
              </div>
              {f.targetPost && (
                <div className="mb-3 p-3 bg-slate-50 rounded-lg">
                  <p className="text-sm font-semibold">Post: {f.targetPost.title}</p>
                </div>
              )}
              {f.targetComment && (
                <div className="mb-3 p-3 bg-slate-50 rounded-lg">
                  <p className="text-sm font-semibold">Comment: {f.targetComment.contentMd}</p>
                </div>
              )}
              <div className="flex gap-2">
                <button
                  onClick={() => resolveFlag(f.id, 'APPROVED')}
                  className="px-4 py-2 rounded-lg bg-green-600 text-white text-sm hover:bg-green-700"
                >
                  Approve
                </button>
                <button
                  onClick={() => resolveFlag(f.id, 'REJECTED')}
                  className="px-4 py-2 rounded-lg bg-red-600 text-white text-sm hover:bg-red-700"
                >
                  Reject
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
