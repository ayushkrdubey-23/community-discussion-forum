'use client';

import { useEffect, useState, useCallback } from 'react';
import Link from 'next/link';
import { apiFetch } from '@/lib/api';
import { Navbar } from '@/components/navbar';
import { useAuth } from '@/store/auth';
import { useToast } from '@/components/ui/toast-provider';
import { Skeleton, SkeletonAvatar, SkeletonText } from '@/components/ui/skeleton';
import {
  ArrowUp,
  ArrowDown,
  MessageSquare,
  Tag,
  Users,
  ThumbsUp,
  ThumbsDown,
  Share2,
  Bookmark,
  MoreHorizontal,
  Hash,
} from 'lucide-react';

interface Post {
  id: string;
  title: string;
  contentMd: string;
  authorId: string;
  author: { id: string; name: string; avatarUrl?: string | null; role: string };
  category: { id: string; name: string; slug: string };
  tags: Array<{ id: string; name: string; slug: string }>;
  score: number;
  createdAt: string;
  updatedAt: string;
  isPinned: boolean;
  isLocked: boolean;
  _count: { comments: number; votes: number; bookmarks: number };
  votes?: Array<{ id: string; userId: string; type: 'UP' | 'DOWN' }>;
  bookmarks?: Array<{ id: string; userId: string; postId: string }>;
}

interface VoteState {
  type: 'UP' | 'DOWN' | null;
}

export default function Home() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [voteStates, setVoteStates] = useState<Record<string, VoteState>>({});
  const [bookmarkStates, setBookmarkStates] = useState<Record<string, boolean>>({});
  const { user } = useAuth();
  const { toast: showToast } = useToast();

  const fetchPosts = useCallback(async () => {
    setLoading(true);
    try {
      const data = await apiFetch('/posts');
      const postsData: Post[] = Array.isArray(data) ? data : data.items || [];
      setPosts(postsData);

      const newVoteStates: Record<string, VoteState> = {};
      const newBookmarkStates: Record<string, boolean> = {};

      postsData.forEach((p) => {
        const userVote = p.votes?.find((v) => v.userId === user?.id);
        newVoteStates[p.id] = { type: userVote?.type || null };
        newBookmarkStates[p.id] = p.bookmarks?.some((b) => b.userId === user?.id) || false;
      });

      setVoteStates(newVoteStates);
      setBookmarkStates(newBookmarkStates);
    } catch (err) {
      showToast({ title: 'Error', message: 'Failed to load posts', type: 'error' });
    } finally {
      setLoading(false);
    }
  }, [user?.id, showToast]);

  useEffect(() => {
    fetchPosts();
  }, [fetchPosts]);

  async function handleVote(postId: string, type: 'UP' | 'DOWN') {
    if (!user) return;
    const current = voteStates[postId];
    if (current?.type === type) return;

    try {
      await apiFetch(`/posts/${postId}/vote`, {
        method: 'POST',
        body: JSON.stringify({ type }),
      });

      const post = posts.find((p) => p.id === postId);
      if (!post) return;

      setPosts((prev) =>
        prev.map((p) => {
          if (p.id !== postId) return p;
          let newScore = p.score;
          if (current?.type === 'UP' && type === 'DOWN') newScore -= 2;
          else if (current?.type === 'DOWN' && type === 'UP') newScore += 2;
          else if (!current && type === 'UP') newScore += 1;
          else if (!current && type === 'DOWN') newScore -= 1;

          return {
            ...p,
            score: newScore,
            votes: [
              ...(p.votes || []).filter((v) => v.userId !== user.id),
              { id: crypto.randomUUID(), userId: user.id, type },
            ],
          };
        })
      );

      setVoteStates((prev) => ({ ...prev, [postId]: { type } }));
    } catch (err) {
      showToast({ title: 'Error', message: 'Failed to vote', type: 'error' });
    }
  }

  async function handleBookmark(postId: string) {
    if (!user) return;
    const isBookmarked = bookmarkStates[postId];

    try {
      if (isBookmarked) {
        await apiFetch(`/bookmarks/${postId}`, { method: 'DELETE' });
      } else {
        await apiFetch(`/bookmarks/${postId}`, { method: 'POST' });
      }

      setPosts((prev) =>
        prev.map((p) => {
          if (p.id !== postId) return p;
          return {
            ...p,
            _count: { ...p._count, bookmarks: isBookmarked ? Math.max(0, p._count.bookmarks - 1) : p._count.bookmarks + 1 },
            bookmarks: isBookmarked
              ? (p.bookmarks || []).filter((b) => b.userId !== user.id)
              : [...(p.bookmarks || []), { id: crypto.randomUUID(), userId: user.id, postId }],
          };
        })
      );

      setBookmarkStates((prev) => ({ ...prev, [postId]: !isBookmarked }));
      showToast({
        title: isBookmarked ? 'Removed bookmark' : 'Bookmarked',
        type: 'success',
      });
    } catch (err) {
      showToast({ title: 'Error', message: 'Failed to bookmark', type: 'error' });
    }
  }

  if (loading) {
    return (
      <div className="page-container">
        <Navbar />
        <div className="grid lg:grid-cols-12 gap-6">
          <div className="lg:col-span-8 space-y-6">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="card animate-pulse">
                <div className="post-header">
                  <SkeletonAvatar />
                  <div className="flex-1">
                    <Skeleton width="60%" height="0.875rem" />
                    <Skeleton width="40%" height="0.75rem" className="mt-1" />
                  </div>
                </div>
                <SkeletonText lines={4} />
              </div>
            ))}
          </div>
          <div className="lg:col-span-4 space-y-6">
            <div className="card p-6">
              <h3 className="text-lg font-bold mb-4">Trending Tags</h3>
              <div className="space-y-3">
                {Array.from({ length: 6 }).map((_, i) => (
                  <div key={i} className="flex items-center justify-between p-3 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors cursor-pointer">
                    <Skeleton width="40%" height="0.875rem" />
                    <Skeleton width="20%" height="0.75rem" />
                  </div>
                ))}
              </div>
            </div>
            <div className="card p-6">
              <h3 className="text-lg font-bold mb-4">Popular Communities</h3>
              <div className="space-y-3">
                {Array.from({ length: 4 }).map((_, i) => (
                  <div key={i} className="flex items-center gap-3 p-3 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors cursor-pointer">
                    <Skeleton className="w-10 h-10 rounded-full" />
                    <div className="flex-1">
                      <Skeleton width="70%" height="0.875rem" />
                      <Skeleton width="50%" height="0.75rem" className="mt-1 opacity-60" />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="page-container">
      <Navbar />
      <div className="grid lg:grid-cols-12 gap-6">
        {/* Left Column: Main Feed */}
        <div className="lg:col-span-8 space-y-6">
          {/* Post Creation Shortcut */}
          <div className="card p-4 sm:p-6">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-full bg-indigo-100 dark:bg-indigo-900 flex items-center justify-center text-indigo-600 dark:text-indigo-400 font-bold text-sm">
                {user?.name?.charAt(0) || 'U'}
              </div>
              <div className="flex-1 min-w-0">
                {!user ? (
                  <div className="p-4 rounded-lg bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700">
                    <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">Sign in to create a post</p>
                    <Link href="/login" className="btn-primary text-sm px-4 py-2">
                      Sign in now
                    </Link>
                  </div>
                ) : (
                  <div className="space-y-3">
                    <textarea
                      className="input h-32 font-sans"
                      placeholder="What's happening?"
                      rows={3}
                    />
                    <div className="flex justify-end">
                      <button className="btn-primary text-sm px-4 py-2">
                        Post
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Feed Filter Bar */}
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1 px-3 py-2 rounded-lg border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-800">
              <Hash className="w-4 h-4 text-gray-400" />
              <span className="text-sm font-medium text-gray-600 dark:text-gray-300">All communities</span>
            </div>
            <div className="flex items-center gap-1 px-3 py-2 rounded-lg border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-800">
              <span className="text-sm font-medium text-gray-600 dark:text-gray-300">Sort by</span>
              <span className="text-xs px-2 py-1 rounded bg-indigo-600 text-white font-semibold">Hot</span>
            </div>
            <div className="ml-auto flex items-center gap-2">
              <span className="text-xs font-medium text-gray-500 dark:text-gray-400">
                {posts.length} posts
              </span>
            </div>
          </div>

          {/* Posts List */}
          {posts.length === 0 ? (
            <div className="empty-state">
              <Hash className="w-16 h-16 text-gray-300 dark:text-gray-600 mb-4" />
              <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-2">No posts yet</h3>
              <p className="text-gray-500 dark:text-gray-400 mb-4">Be the first to start a discussion!</p>
              {user && (
                <button className="btn-primary px-6 py-2">Create Post</button>
              )}
            </div>
          ) : (
            <div className="space-y-4">
              {posts.map((post) => {
                const voteState = voteStates[post.id];
                const isBookmarked = bookmarkStates[post.id];
                return (
                  <Link
                    key={post.id}
                    href={`/post/${post.id}`}
                    className="post-card group block"
                  >
                    <div className="post-header">
                      <div className="w-8 h-8 rounded-full overflow-hidden border border-gray-200 dark:border-gray-600">
                        <img
                          src={post.author.avatarUrl || `https://api.dicebear.com/7.x/avataaars/svg?seed=${post.author.id}`}
                          alt={post.author.name}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold text-gray-900 dark:text-white truncate">{post.author.name}</p>
                        <p className="text-xs text-gray-500 dark:text-gray-400">
                          {post.category.name} • {new Date(post.createdAt).toLocaleDateString()}
                        </p>
                      </div>
                      <div className="text-xs text-gray-400">
                        {post.isPinned && <span className="px-2 py-0.5 rounded bg-indigo-100 dark:bg-indigo-900 text-indigo-600 dark:text-indigo-400 text-xs font-bold">Pinned</span>}
                      </div>
                    </div>
                    <h2 className="text-lg font-bold text-gray-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors mb-2 leading-tight">
                      {post.title}
                    </h2>
                    <p className="text-sm text-gray-600 dark:text-gray-300 line-clamp-2 mb-3">{post.contentMd}</p>
                    <div className="flex flex-wrap gap-2 mb-3">
                      {post.tags.slice(0, 3).map((tag) => (
                        <span
                          key={tag.id}
                          className="badge bg-indigo-100 dark:bg-indigo-900 text-indigo-600 dark:text-indigo-400"
                        >
                          #{tag.name}
                        </span>
                      ))}
                    </div>
                    <div className="flex items-center justify-between gap-4">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={(e) => {
                            e.preventDefault();
                            handleVote(post.id, 'UP');
                          }}
                          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                            voteState?.type === 'UP'
                              ? 'bg-indigo-600 text-white'
                              : 'text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'
                          }`}
                        >
                          <ThumbsUp className="w-4 h-4" />
                          <span>{post.score}</span>
                        </button>
                        <button
                          onClick={(e) => {
                            e.preventDefault();
                            handleVote(post.id, 'DOWN');
                          }}
                          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                            voteState?.type === 'DOWN'
                              ? 'bg-indigo-600 text-white'
                              : 'text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'
                          }`}
                        >
                          <ThumbsDown className="w-4 h-4" />
                        </button>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={(e) => {
                            e.preventDefault();
                            handleBookmark(post.id);
                          }}
                          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                            isBookmarked ? 'bg-indigo-600 text-white' : 'text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'
                          }`}
                        >
                          {isBookmarked ? (
  <Bookmark className="w-4 h-4 text-indigo-600 dark:text-indigo-400 fill-indigo-600 dark:fill-indigo-400" />
) : (
  <Bookmark className="w-4 h-4" />
)}
                          <span className="hidden sm:inline">{post._count.bookmarks}</span>
                        </button>
                        <button className="text-gray-600 dark:text-gray-300 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">
                          <MessageSquare className="w-4 h-4" />
                          <span className="hidden sm:inline text-sm">{post._count.comments}</span>
                        </button>
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </div>

        {/* Right Column: Sidebar */}
        <div className="lg:col-span-4 space-y-6">
          <div className="card p-5 sticky top-24">
            <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
              <Users className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
              Trending Tags
            </h3>
            <div className="flex flex-wrap gap-2">
              {['#General', '#Announcement', '#Question', '#Help', '#Showcase', '#Meta'].map((tag, i) => (
                <button
                  key={i}
                  className="badge bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 cursor-pointer hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors"
                >
                  {tag}
                </button>
              ))}
            </div>
          </div>

          <div className="card p-5 sticky top-[calc(24px+100%)]">
            <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
              <Hash className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
              Popular Communities
            </h3>
            <div className="space-y-3">
              {[
                { name: 'General Discussion', members: '2.4k', posts: '156' },
                { name: 'Help & Support', members: '1.8k', posts: '89' },
                { name: 'Announcements', members: '3.1k', posts: '42' },
                { name: 'Off Topic', members: '900', posts: '203' },
              ].map((c, i) => (
                <div key={i} className="flex items-center gap-3 p-3 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors cursor-pointer group">
                  <div className="w-10 h-10 rounded-full bg-indigo-100 dark:bg-indigo-900 flex items-center justify-center text-indigo-600 dark:text-indigo-400 font-bold text-xs group-hover:scale-105 transition-transform">
                    {c.name.charAt(0)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900 dark:text-white truncate">{c.name}</p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      {c.members} members • {c.posts} posts
                    </p>
                  </div>
                  <Link href="/communities" className="text-xs px-2 py-1 rounded bg-indigo-600 text-white text-xs font-bold">
                    Join
                  </Link>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
