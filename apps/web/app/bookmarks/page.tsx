'use client';

import { useEffect, useState } from 'react';
import { apiFetch } from '@/lib/api';
import { Navbar } from '@/components/navbar';
import { useAuth } from '@/store/auth';
import { Bookmark, Trash2 } from 'lucide-react';

export default function Bookmarks() {
  const [bookmarks, setBookmarks] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  useEffect(() => {
    apiFetch('/bookmarks').then((data: any) => {
      setBookmarks(data);
      setLoading(false);
    });
  }, []);

  async function removeBookmark(postId: string) {
    await apiFetch(`/bookmarks/${postId}`, { method: 'DELETE' });
    setBookmarks((prev) => prev.filter((b) => b.post.id !== postId));
  }

  return (
    <div className="max-w-5xl mx-auto pt-20 px-4 pb-12">
      <Navbar />
      <h1 className="text-2xl font-bold mb-6">Bookmarks</h1>

      {loading ? (
        <p className="text-slate-500">Loading...</p>
      ) : bookmarks.length === 0 ? (
        <div className="text-center py-20 text-slate-500">
          <Bookmark className="w-12 h-12 mx-auto mb-4 opacity-50" />
          <p>No bookmarked posts yet.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {bookmarks.map((b) => (
            <div key={b.id} className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-lg font-bold">{b.post.title}</h3>
                <button
                  onClick={() => removeBookmark(b.post.id)}
                  className="text-slate-400 hover:text-red-500"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
              <p className="text-slate-600 mb-3">{b.post.contentMd}</p>
              <div className="flex items-center gap-4 text-xs text-slate-500">
                <span>{b.post.category.name}</span>
                <span>{b.post.score} points</span>
                <span>{b.post._count.comments} comments</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
