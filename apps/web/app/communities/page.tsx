'use client';

import { useEffect, useState } from 'react';
import { apiFetch } from '@/lib/api';
import { Navbar } from '@/components/navbar';
import { useAuth } from '@/store/auth';
import { useToast } from '@/components/ui/toast-provider';
import { Users, Hash, Shield } from 'lucide-react';

export default function Communities() {
  const [communities, setCommunities] = useState<any[]>([]);
const [loading, setLoading] = useState(true);
  const { toast: showToast } = useToast();

  useEffect(() => {
    loadCommunities();
  }, []);

  async function loadCommunities() {
    try {
      const data = await apiFetch('/communities');
      setCommunities(Array.isArray(data) ? data : []);
    } catch (err) {
      showToast({ title: 'Error', message: 'Failed to load communities', type: 'error' });
    } finally {
      setLoading(false);
    }
  }

  async function joinCommunity(communityId: string) {
    try {
      await apiFetch(`/communities/${communityId}/join`, { method: 'POST' });
      setCommunities((prev) =>
        prev.map((c) =>
          c.id === communityId ? { ...c, _count: { ...c._count, members: (c._count?.members || 0) + 1 } } : c
        )
      );
      showToast({ title: 'Joined community!', type: 'success' });
    } catch (err) {
      showToast({ title: 'Error', message: 'Failed to join community', type: 'error' });
    }
  }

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
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Communities</h1>
          <p className="text-gray-500 dark:text-gray-400">Explore and join communities</p>
        </div>
<button className="btn-primary">
          Create Community
        </button>
      </div>

      {communities.length === 0 ? (
        <div className="empty-state">
          <Users className="w-16 h-16 text-gray-300 dark:text-gray-600 mb-4" />
          <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-2">No communities yet</h3>
          <p className="text-gray-500 dark:text-gray-400">Be the first to create a community!</p>
        </div>
      ) : (
        <div className="grid md:grid-cols-3 lg:grid-cols-4 gap-6">
          {communities.map((c) => (
            <div key={c.id} className="card p-5 hover:shadow-md transition-shadow group">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-lg bg-indigo-100 dark:bg-indigo-900 flex items-center justify-center text-indigo-600 dark:text-indigo-400 font-bold text-sm">
                  {c.name.charAt(0)}
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="text-lg font-bold text-gray-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                    {c.name}
                  </h3>
                  {c.isPrivate && (
                    <span className="text-xs font-medium bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 px-2 py-0.5 rounded">
                      Private
                    </span>
                  )}
                </div>
              </div>
              {c.description && (
                <p className="text-sm text-gray-600 dark:text-gray-300 line-clamp-2 mb-4">{c.description}</p>
              )}
              <div className="flex items-center gap-2 text-xs text-gray-500 dark:text-gray-400 mb-4">
                <Users className="w-3 h-3" />
                <span>{c._count?.members || 0} members</span>
                <span className="ml-auto">
                  <Hash className="w-3 h-3" /> {c._count?.posts || 0} posts
                </span>
              </div>
              <button
                onClick={() => joinCommunity(c.id)}
                className="w-full py-2 rounded-lg bg-indigo-600 text-white font-medium hover:bg-indigo-700 transition-colors text-sm"
              >
                Join Community
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

