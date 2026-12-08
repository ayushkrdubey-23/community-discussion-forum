'use client';

import { useEffect, useState, useCallback } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { apiFetch } from '@/lib/api';
import { Navbar } from '@/components/navbar';
import { useAuth } from '@/store/auth';
import { useToast } from '@/components/ui/toast-provider';
import {
  ArrowUp,
  ArrowDown,
  MessageSquare,
  Tag,
  ThumbsUp,
  ThumbsDown,
  Share2,
  Bookmark,
  MoreHorizontal,
} from 'lucide-react';

interface Comment {
  id: string;
  contentMd: string;
  authorId: string;
  author: { id: string; name: string; avatarUrl?: string | null };
  createdAt: string;
  updatedAt: string;
  votes?: Array<{ id: string; userId: string; type: 'UP' | 'DOWN' }>;
  parentId?: string | null;
  replies?: Comment[];
}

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
  comments?: Comment[];
}

export default function PostPage() {
  const params = useParams();
  const router = useRouter();
  const [post, setPost] = useState<Post | null>(null);
  const [comments, setComments] = useState<Comment[]>([]);
  const [commentContent, setCommentContent] = useState('');
  const [loading, setLoading] = useState(true);
  const [voteStates, setVoteStates] = useState<Record<string, 'UP' | 'DOWN' | null>>({});
  const [bookmarkState, setBookmarkState] = useState(false);
  const [commentVoteStates, setCommentVoteStates] = useState<Record<string, 'UP' | 'DOWN' | null>>({});
  const { user } = useAuth();
  const { toast: showToast } = useToast();

  const fetchPost = useCallback(async () => {
    setLoading(true);
    try {
      const data = await apiFetch(`/posts/${params.id}`);
      setPost(data);

      const userVote = data.votes?.find((v: any) => v.userId === user?.id);
      setVoteStates({ [data.id]: userVote?.type || null });
      setBookmarkState(data.bookmarks?.some((b: any) => b.userId === user?.id) || false);

      const commentVoteStates: Record<string, 'UP' | 'DOWN' | null> = {};
      (data.comments || []).forEach((c: Comment) => {
        const cv = c.votes?.find((v: any) => v.userId === user?.id);
        commentVoteStates[c.id] = cv?.type || null;
      });
      setCommentVoteStates(commentVoteStates);
      setComments(data.comments || []);
    } catch (err) {
      showToast({ title: 'Error', message: 'Failed to load post', type: 'error' });
    } finally {
      setLoading(false);
    }
  }, [params.id, user?.id, showToast]);

  useEffect(() => {
    fetchPost();
  }, [fetchPost]);

  async function handlePostVote(type: 'UP' | 'DOWN') {
    if (!user) return router.push('/login');
    if (!post) return;
    const current = voteStates[post.id];
    if (current === type) return;

    try {
      await apiFetch(`/posts/${post.id}/vote`, {
        method: 'POST',
        body: JSON.stringify({ type }),
      });

      const current = voteStates[post.id];
      let newScore = post.score;
      if (current === 'UP' && type === 'DOWN') newScore -= 2;
      else if (current === 'DOWN' && type === 'UP') newScore += 2;
      else if (!current && type === 'UP') newScore += 1;
      else if (!current && type === 'DOWN') newScore -= 1;

      setPost((prev) => (prev ? { ...prev, score: newScore } : prev));

      setVoteStates({ ...voteStates, [post.id]: type });
    } catch (err) {
      showToast({ title: 'Error', message: 'Failed to vote', type: 'error' });
    }
  }

  async function handleBookmark() {
    if (!user) return router.push('/login');
    if (!post) return;

    try {
      if (bookmarkState) {
        await apiFetch(`/bookmarks/${post.id}`, { method: 'DELETE' });
      } else {
        await apiFetch(`/bookmarks/${post.id}`, { method: 'POST' });
      }
      setBookmarkState(!bookmarkState);
      showToast({
        title: bookmarkState ? 'Bookmark removed' : 'Post bookmarked',
        type: 'success',
      });
    } catch (err) {
      showToast({ title: 'Error', message: 'Failed to update bookmark', type: 'error' });
    }
  }

  async function addComment(e: React.FormEvent) {
    e.preventDefault();
    if (!user || !commentContent.trim() || !post) return;

    try {
      const c = await apiFetch('/comments', {
        method: 'POST',
        body: JSON.stringify({ postId: post.id, contentMd: commentContent }),
      });
      setComments((prev) => [...prev, c as Comment]);
      setCommentContent('');
      if (post) {
        setPost({ ...post, _count: { ...post._count, comments: post._count.comments + 1 } });
      }
    } catch (err) {
      showToast({ title: 'Error', message: 'Failed to add comment', type: 'error' });
    }
  }

  async function handleCommentVote(commentId: string, type: 'UP' | 'DOWN') {
    if (!user) return router.push('/login');
    const current = commentVoteStates[commentId];
    if (current === type) return;

    try {
      await apiFetch(`/comments/${commentId}/vote`, {
        method: 'POST',
        body: JSON.stringify({ type }),
      });
      setCommentVoteStates({ ...commentVoteStates, [commentId]: type });
    } catch (err) {
      showToast({ title: 'Error', message: 'Failed to vote on comment', type: 'error' });
    }
  }

  if (loading) {
    return (
      <div className="page-container">
        <Navbar />
        <div className="flex flex-col items-center justify-center py-20">
          <div className="w-8 h-8 animate-spin rounded-full border-2 border-indigo-600 dark:border-indigo-400 border-t-transparent mb-4" />
          <p className="text-gray-600 dark:text-gray-400">Loading post...</p>
        </div>
      </div>
    );
  }

  if (!post) {
    return (
      <div className="page-container">
        <Navbar />
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <h1 className="text-xl font-bold text-gray-900 dark:text-white mb-2">Post not found</h1>
          <p className="text-gray-500 dark:text-gray-400">The post you're looking for doesn't exist.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="page-container">
      <Navbar />
      <div className="max-w-4xl mx-auto">
        <div className="lg:grid lg:grid-cols-3 lg:gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            <article className="card">
              <div className="p-6">
                <div className="flex items-start justify-between gap-4 mb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full overflow-hidden border border-gray-200 dark:border-gray-600">
                      <img
                        src={post.author.avatarUrl || `https://api.dicebear.com/7.x/avataaars/svg?seed=${post.author.id}`}
                        alt={post.author.name}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-gray-900 dark:text-white">{post.author.name}</p>
                      <span className={`text-xs font-medium ${post.author.role === 'ADMIN' ? 'text-purple-600 dark:text-purple-400' : post.author.role === 'MOD' ? 'text-orange-600 dark:text-orange-400' : 'text-indigo-600 dark:text-indigo-400'}`}>
                        {post.author.role}
                      </span>
                    </div>
                  </div>
                  <div className="text-right hidden sm:block">
                    <p className="text-sm text-gray-500 dark:text-gray-400">{new Date(post.createdAt).toLocaleDateString()}</p>
                    <p className="text-xs text-gray-400 dark:text-gray-500">{new Date(post.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
                  </div>
                  <MoreHorizontal className="w-5 h-5 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 cursor-pointer" />
                </div>

                <div className="flex flex-wrap gap-2 mb-4">
                  <span className="badge bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300">
                    {post.category.name}
                  </span>
                  {post.tags.map((tag) => (
                    <span key={tag.id} className="badge bg-indigo-100 dark:bg-indigo-900 text-indigo-600 dark:text-indigo-400">
                      #{tag.name}
                    </span>
                  ))}
                </div>

                <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-4 leading-tight">{post.title}</h1>
                <div className="prose prose-indigo dark:prose-invert max-w-none text-gray-700 dark:text-gray-300 mb-6">
                  {post.contentMd.split('\n\n').map((para, i) => (
                    <p key={i} className="mb-4">{para}</p>
                  ))}
                </div>

                <div className="flex items-center justify-between gap-4 border-t border-gray-200 dark:border-gray-700 pt-6">
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handlePostVote('UP')}
                      className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                        voteStates[post.id] === 'UP'
                          ? 'bg-indigo-600 text-white'
                          : 'text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'
                      }`}
                    >
                      <ThumbsUp className="w-4 h-4" />
                      <span>{post.score}</span>
                    </button>
                    <button
                      onClick={() => handlePostVote('DOWN')}
                      className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                    >
                      <ThumbsDown className="w-4 h-4" />
                    </button>
                    <button className="text-gray-600 dark:text-gray-300 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">
                      <MessageSquare className="w-4 h-4" />
                      <span className="ml-1 text-sm">{post._count.comments}</span>
                    </button>
                    <button
                      onClick={handleBookmark}
                      className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                        bookmarkState ? 'bg-indigo-600 text-white' : 'text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'
                      }`}
                    >
                      {bookmarkState ? (
  <Bookmark className="w-4 h-4 text-indigo-600 dark:text-indigo-400 fill-indigo-600 dark:fill-indigo-400" />
) : (
  <Bookmark className="w-4 h-4" />
)}
                      <span className="ml-1 text-sm hidden sm:inline">{post._count.bookmarks}</span>
                    </button>
                  </div>
                  <div className="flex items-center gap-2">
                    <Share2 className="w-4 h-4 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors" />
                  </div>
                </div>
              </div>
            </article>

            {/* Comments Section */}
            <div className="card">
              <div className="p-6">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-lg font-bold text-gray-900 dark:text-white">
                    Comments ({post._count.comments})
                  </h2>
                </div>

                <form onSubmit={addComment} className="space-y-4 mb-8">
                  <div className="relative">
                    <MessageSquare className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
                    <textarea
                      className="input pl-10 min-h-[100px]"
                      value={commentContent}
                      onChange={(e) => setCommentContent(e.target.value)}
                      placeholder="Write a comment..."
                      required
                      disabled={!user}
                    />
                  </div>
                  <button
                    type="submit"
                    className="btn-primary px-6 py-2"
                    disabled={!user || !commentContent.trim()}
                  >
                    Comment
                  </button>
                  {!user && (
                    <p className="text-xs text-red-500 dark:text-red-400 mt-2">Sign in to comment.</p>
                  )}
                </form>

                <div className="space-y-4">
                  {comments.length === 0 ? (
                    <div className="empty-state py-12">
                      <MessageSquare className="w-12 h-12 text-gray-300 dark:text-gray-600 mb-3" />
                      <p className="text-gray-500 dark:text-gray-400">No comments yet. Be the first to reply!</p>
                    </div>
                  ) : (
                    comments.map((comment) => (
                      <div key={comment.id} className="space-y-3 pt-4 border-t border-gray-100 dark:border-gray-700 first:border-none first:pt-0">
                        <div className="flex items-start gap-3">
                          <div className="w-8 h-8 rounded-full overflow-hidden border border-gray-200 dark:border-gray-600 flex-shrink-0">
                            <img
                              src={comment.author.avatarUrl || `https://api.dicebear.com/7.x/avataaars/svg?seed=${comment.author.id}`}
                              alt={comment.author.name}
                              className="w-full h-full object-cover"
                            />
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 mb-1">
                              <span className="text-sm font-semibold text-gray-900 dark:text-white">{comment.author.name}</span>
                              <span className="text-xs text-gray-400 dark:text-gray-500">{new Date(comment.createdAt).toLocaleDateString()}</span>
                            </div>
                            <p className="text-sm text-gray-700 dark:text-gray-300">{comment.contentMd}</p>
                            <div className="flex items-center gap-4 mt-2">
                              <button
                                onClick={() => handleCommentVote(comment.id, 'UP')}
                                className="flex items-center gap-1 px-2 py-1 rounded text-xs font-medium transition-colors text-gray-500 dark:text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-700"
                              >
                                <ThumbsUp className="w-3 h-3" />
                              </button>
                              <button
                                onClick={() => handleCommentVote(comment.id, 'DOWN')}
                                className="flex items-center gap-1 px-2 py-1 rounded text-xs font-medium transition-colors text-gray-500 dark:text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-700"
                              >
                                <ThumbsDown className="w-3 h-3" />
                              </button>
                              <button className="text-xs text-gray-500 dark:text-gray-500 hover:text-indigo-600 dark:hover:text-indigo-400">
                                Reply
                              </button>
                              <Share2 className="w-3 h-3 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 cursor-pointer" />
                            </div>
                          </div>
                        </div>
                        {comment.replies && comment.replies.length > 0 && (
                          <div className="ml-12 mt-3 border-l-2 border-gray-100 dark:border-gray-700 pl-4 space-y-3">
                            {comment.replies.map((reply) => (
                              <div key={reply.id} className="flex items-start gap-3">
                                <div className="w-6 h-6 rounded-full overflow-hidden border border-gray-200 dark:border-gray-600 flex-shrink-0">
                                  <img
                                    src={reply.author.avatarUrl || `https://api.dicebear.com/7.x/avataaars/svg?seed=${reply.author.id}`}
                                    alt={reply.author.name}
                                    className="w-full h-full object-cover"
                                  />
                                </div>
                                <div className="flex-1 min-w-0">
                                  <div className="flex items-center gap-2 mb-1">
                                    <span className="text-sm font-semibold text-gray-900 dark:text-white">{reply.author.name}</span>
                                    <span className="text-xs text-gray-400 dark:text-gray-500">replied</span>
                                  </div>
                                  <p className="text-sm text-gray-700 dark:text-gray-300">{reply.contentMd}</p>
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
