'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { apiFetch } from '@/lib/api';
import { Navbar } from '@/components/navbar';
import { useAuth } from '@/store/auth';
import { ArrowUp, ArrowDown, MessageSquare, ThumbsUp, ThumbsDown, Share2, MoreHorizontal } from 'lucide-react';

export default function PostPage() {
  const params = useParams();
  const router = useRouter();
  const [post, setPost] = useState<any>(null);
  const [comments, setComments] = useState<any[]>([]);
  const [content, setContent] = useState('');
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  useEffect(() => {
    apiFetch(`/posts/${params.id}`).then((data: any) => {
      setPost(data);
      setComments(data.comments || []);
      setLoading(false);
    });
  }, [params.id]);

  async function vote(type: 'UP' | 'DOWN') {
    if (!user) return router.push('/login');
    await apiFetch(`/posts/${post.id}/vote`, { method: 'POST', body: JSON.stringify({ type }) });
    apiFetch(`/posts/${post.id}`).then((d: any) => setPost(d));
  }

  async function addComment(e: React.FormEvent) {
    e.preventDefault();
    if (!user || !content.trim()) return;
    const c = await apiFetch('/comments', {
      method: 'POST',
      body: JSON.stringify({ postId: post.id, contentMd: content }),
    });
    setComments([...comments, c]);
    setContent('');
  }

  return (
    <div className="max-w-4xl mx-auto pt-20 px-4 pb-12">
      <Navbar />
      {loading ? (
        <p className="text-slate-500">Loading post...</p>
      ) : post ? (
        <div className="space-y-6">
          <article className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
            <div className="flex items-center gap-2 mb-2">
              <span className="text-xs font-medium text-indigo-600 uppercase">{post.category.name}</span>
              {post.tags.map((t: any) => (
                <span key={t.id} className="text-[10px] font-semibold text-slate-400 bg-slate-100 px-2 py-0.5 rounded-full">
                  #{t.name}
                </span>
              ))}
            </div>
            <h1 className="text-2xl font-bold mb-2">{post.title}</h1>
            <div className="text-slate-600 whitespace-pre-line mb-4">{post.contentMd}</div>
            <div className="flex items-center gap-4 text-sm text-slate-500 border-t pt-3 mt-4">
              <span>{post.author.name} • {new Date(post.createdAt).toLocaleDateString()}</span>
              <div className="flex items-center gap-2 ml-auto">
                <button onClick={() => vote('UP')} className="flex items-center gap-1 text-indigo-600 hover:text-indigo-800">
                  <ThumbsUp className="w-4 h-4" /> <span className="font-medium">{post.score}</span>
                </button>
                <button onClick={() => vote('DOWN')} className="text-slate-500 hover:text-slate-800">
                  <ThumbsDown className="w-4 h-4" />
                </button>
                <button className="text-slate-500 hover:text-slate-800">
                  <MessageSquare className="w-4 h-4" /> {post._count.comments}
                </button>
              </div>
            </div>
          </article>

          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
            <h2 className="text-lg font-bold mb-4">Comments ({comments.length})</h2>
            <form onSubmit={addComment} className="space-y-3 mb-6">
              <textarea
                className="w-full border border-slate-300 rounded-xl px-4 py-3 focus:ring-2 focus:ring-indigo-500 outline-none h-32"
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="Write a comment..."
                disabled={!user}
              />
              <button
                className="px-4 py-2 rounded-lg bg-indigo-600 text-white font-medium hover:bg-indigo-700 disabled:opacity-60"
                disabled={!user}
              >
                Comment
              </button>
            </form>
            <div className="space-y-4">
              {comments.map((c) => (
                <div key={c.id} className="border-b pb-4 last:border-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-xs font-semibold">{c.author.name}</span>
                    <span className="text-xs text-slate-400">{new Date(c.createdAt).toLocaleDateString()}</span>
                    <div className="ml-auto flex items-center gap-1">
                      <button onClick={() => {}} className="text-slate-400 hover:text-indigo-600">
                        <ThumbsUp className="w-3 h-3" />
                      </button>
                      <button onClick={() => {}} className="text-slate-400 hover:text-indigo-600">
                        <ThumbsDown className="w-3 h-3" />
                      </button>
                      <button onClick={() => {}} className="text-slate-400 hover:text-indigo-600">
                        <Share2 className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                  <p className="text-sm text-slate-700">{c.contentMd}</p>
                  {c.replies?.length && (
                    <div className="ml-8 mt-2 border-l border-slate-200 pl-4 space-y-3">
                      {c.replies.map((r: any) => (
                        <div key={r.id} className="p-2 bg-slate-50 rounded-lg">
                          <div className="flex items-center gap-2 mb-1">
                            <span className="text-xs font-semibold">{r.author.name}</span>
                            <span className="text-xs text-slate-400">replied</span>
                          </div>
                          <p className="text-sm text-slate-700">{r.contentMd}</p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
