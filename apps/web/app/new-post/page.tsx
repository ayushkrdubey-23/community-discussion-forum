'use client';

import Link from 'next/link';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { apiFetch } from '@/lib/api';
import { Navbar } from '@/components/navbar';
import { useAuth } from '@/store/auth';
import { useToast } from '@/components/ui/toast-provider';
import { Tag as TagIcon } from 'lucide-react';

export default function NewPost() {
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [tagIds, setTagIds] = useState<string[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [tags, setTags] = useState<any[]>([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { user } = useAuth();
  const { toast: showToast } = useToast();
  const router = useRouter();

  useEffect(() => {
    Promise.all([apiFetch('/categories'), apiFetch('/tags')]).then(
      ([cats, tags]) => {
        setCategories(Array.isArray(cats) ? cats : cats.items || []);
        setTags(Array.isArray(tags) ? tags : tags.items || []);
      },
      () => showToast({ title: 'Error', message: 'Failed to load categories', type: 'error' })
    );
  }, [showToast]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const post = await apiFetch('/posts', {
        method: 'POST',
        body: JSON.stringify({
          title,
          contentMd: content,
          categoryId,
          tagIds: tagIds.length ? tagIds : undefined,
        }),
      });
      showToast({ title: 'Post created!', type: 'success' });
      router.push(`/post/${post.id}`);
    } catch (err: any) {
      setError(err.message || 'Failed to create post');
      showToast({ title: 'Error', message: err.message, type: 'error' });
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="page-container">
      <Navbar />
      <div className="max-w-3xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <Link href="/" className="flex items-center gap-2 text-gray-600 dark:text-gray-400 hover:text-indigo-600 dark:hover:text-indigo-400">
            Back to feed
          </Link>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Create Post</h1>
        </div>

        <div className="card">
          <form onSubmit={handleSubmit} className="p-6 sm:p-8 space-y-6">
            {error && (
              <div className="p-3 rounded-lg bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-400 border border-red-100 dark:border-red-800 text-sm">
                {error}
              </div>
            )}
            <div>
              <label className="label">Title</label>
              <input
                className="input"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="What's on your mind?"
                required
                maxLength={200}
              />
            </div>
            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <label className="label">Community</label>
                <select
                  className="input"
                  value={categoryId}
                  onChange={(e) => setCategoryId(e.target.value)}
                >
                  <option value="">Select a community</option>
                  {categories.map((c: any) => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="label">Tags</label>
                <select
                  className="input"
                  multiple
                  value={tagIds}
                  onChange={(e) => {
                    const vals = Array.from(e.target.selectedOptions, (o) => o.value);
                    setTagIds(vals);
                  }}
                >
                  {tags.map((t: any) => (
                    <option key={t.id} value={t.id}>#{t.name}</option>
                  ))}
                </select>
              </div>
            </div>
            <div>
              <label className="label">Content</label>
              <div className="relative">
                <textarea
                  className="input pl-10 min-h-[200px] font-sans text-sm leading-relaxed"
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  placeholder="Write your post here... Supports markdown."
                  required
                />
              </div>
              <div className="mt-2 flex items-center gap-2 text-xs text-gray-500 dark:text-gray-400">
                <span>Add image or attachment (optional)</span>
              </div>
            </div>
            <div className="flex justify-end pt-4">
              <button
                type="button"
                onClick={() => router.back()}
                className="btn-secondary px-6 py-2"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="btn-primary px-6 py-3"
                disabled={loading || !user}
              >
                {loading ? 'Posting...' : 'Create Post'}
              </button>
            </div>
            {!user && (
              <div className="p-3 rounded-lg bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-400 border border-red-100 dark:border-red-800 text-sm text-center">
                Sign in to create a post.
              </div>
            )}
          </form>
        </div>
      </div>
    </div>
  );
}
