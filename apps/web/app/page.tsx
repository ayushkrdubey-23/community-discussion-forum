'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { apiFetch } from '@/lib/api';
import { Navbar } from '@/components/navbar';
import { useAuth } from '@/store/auth';
import { ArrowUp, ArrowDown, MessageSquare, Tag, Users, ThumbsUp, ThumbsDown } from 'lucide-react';

export default function Home() {
  const [posts, setPosts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  useEffect(() => {
    apiFetch('/posts').then((data: any) => {
      setPosts(data.items || data);
      setLoading(false);
    });
  }, []);

  return (
    <div className="max-w-5xl mx-auto pt-20 px-4 pb-12">
      <Navbar />
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-3xl font-bold tracking-tight">Community</h1>
        <div className="flex gap-2">
          <button className="px-4 py-2 rounded-xl border border-slate-200 text-sm font-medium hover:bg-slate-100">
            <Users className="w-4 h-4 inline mr-2" /> Members
          </button>
          <button className="px-4 py-2 rounded-xl bg-indigo-600 text-white text-sm font-medium hover:bg-indigo-700">
            <Tag className="w-4 h-4 inline mr-2" /> Tags
          </button>
        </div>
      </div>

      {loading ? (
        <p className="text-slate-500">Loading posts...</p>
      ) : posts.length === 0 ? (
        <div className="text-center py-20 text-slate-500">
          <p>No posts yet. Be the first to start a discussion.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {posts.map((p: any) => (
            <Link key={p.id} href={`/post/${p.id}`}>
              <article className="group block p-4 rounded-2xl border border-slate-200 bg-white hover:shadow-lg transition">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-medium text-indigo-600 uppercase tracking-wider">
                    {p.category?.name}
                  </span>
                  {p.tags?.slice(0, 2).map((t: any) => (
                    <span key={t.id} className="text-[10px] font-semibold text-slate-400 bg-slate-100 px-2 py-0.5 rounded-full">
                      #{t.name}
                    </span>
                  ))}
                </div>
                <span className="text-xs text-slate-400">{new Date(p.createdAt).toLocaleDateString()}</span>
              </div>
              <h2 className="text-lg font-bold leading-snug group-hover:text-indigo-600 transition">
                {p.title}
              </h2>
              <p className="mt-2 text-sm text-slate-600 line-clamp-2">{p.contentMd}</p>
              <div className="mt-4 flex items-center gap-4 text-xs text-slate-500">
                <div className="flex items-center gap-1">
                  <ThumbsUp className="w-3 h-3" />
                  <span className="font-medium">{p.score} points</span>
                </div>
                <div className="flex items-center gap-1">
                  <MessageSquare className="w-3 h-3" />
                  <span>{p._count?.comments || 0} comments</span>
                </div>
              </div>
            </article>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
