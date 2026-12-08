'use client';

import { useEffect, useState } from 'react';
import { apiFetch } from '@/lib/api';
import { Navbar } from '@/components/navbar';
import { useAuth } from '@/store/auth';
import { useToast } from '@/components/ui/toast-provider';
import { Bookmark, Trash2 } from 'lucide-react';

export default function Bookmarks() {
  const [bookmarks, setBookmarks] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const { toast: showToast } = useToast();

  useEffect(() => {
    loadBookmarks();
  }, []);

  async function loadBookmarks() {
    try {
      const data = await apiFetch('/bookmarks');
      setBookmarks(Array.isArray(data) ? data : []);
    } catch (err) {
      showToast({ title: 'Error', message: 'Failed to load bookmarks', type: 'error' });
    } finally {
      setLoading(false);
    }
  }

  async function removeBookmark(postId: string) {
    try {
      await apiFetch(`/bookmarks/${postId}`, { method: 'DELETE' });
      setBookmarks((prev) => prev.filter((b) => b.post.id !== postId));
      showToast({ title: 'Bookmark removed', type: 'success' });
    } catch (err) {
      showToast({ title: 'Error', message: 'Failed to remove bookmark', type: 'error' });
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
      <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">Bookmarks</h1>

      {bookmarks.length === 0 ? (
        <div className="empty-state">
          <Bookmark className="w-16 h-16 text-gray-300 dark:text-gray-600 mb-4" />
          <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-2">No bookmarks yet</h3>
          <p className="text-gray-500 dark:text-gray-400">Bookmark posts to save them for later.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {bookmarks.map((b) => (
            <div key={b.id} className="card p-4 hover:shadow-md transition-shadow">
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1">
                  <Link
                    href={`/post/${b.post.id}`}
                    className="block"
                  >
                    <h3 className="text-lg font-bold text-gray-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors mb-1">
                      {b.post.title}
                    </h3>
                    <p className="text-sm text-gray-600 dark:text-gray-300 line-clamp-2 mb-3">{b.post.contentMd}</p>
                    <div className="flex items-center gap-4 text-xs text-gray-500 dark:text-gray-400">
                      <span>{b.post.category?.name || 'General'}</span>
                      <span>{b.post.score} points</span>
                      <span>{b.post._count?.comments || 0} comments</span>
                    </div>
                  </Link>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      removeBookmark(b.post.id);
                    }}
                    className="text-gray-400 hover:text-red-500 dark:hover:text-red-400 transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

import Link from 'next/link';
