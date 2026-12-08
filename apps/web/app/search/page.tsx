'use client';

import { useState, useEffect, useCallback } from 'react';
import { apiFetch } from '@/lib/api';
import { Navbar } from '@/components/navbar';
import { Search } from 'lucide-react';
import { Skeleton, SkeletonText } from '@/components/ui/skeleton';

export default function SearchPage() {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [debounceTimer, setDebounceTimer] = useState<NodeJS.Timeout | null>(null);

  const search = useCallback(async () => {
    if (!query.trim()) {
      setResults([]);
      return;
    }
    setLoading(true);
    try {
      const data = await apiFetch(`/search/posts?q=${encodeURIComponent(query)}`);
      setResults(Array.isArray(data) ? data : data.items || []);
    } catch (err) {
      // Error handled by apiFetch
    } finally {
      setLoading(false);
    }
  }, [query]);

  useEffect(() => {
    if (debounceTimer) clearTimeout(debounceTimer);
    const timer = setTimeout(() => search(), 300);
    setDebounceTimer(timer);
    return () => clearTimeout(timer);
  }, [query, search]);

  return (
    <div className="page-container">
      <Navbar />
      <div className="max-w-3xl mx-auto">
        <div className="mb-8">
          <div className="relative">
            <Search className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
            <input
              autoFocus
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && search()}
              className="input pl-10"
              placeholder="Search posts, communities, and tags..."
            />
          </div>
          <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
            Search across posts and communities
          </p>
        </div>

        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-4">
          Search results ({results.length})
        </h2>

        {loading && !query ? (
          <div className="space-y-4">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="card animate-pulse">
                <SkeletonText lines={3} />
              </div>
            ))}
          </div>
        ) : results.length === 0 ? (
          <div className="empty-state">
            <Search className="w-16 h-16 text-gray-300 dark:text-gray-600 mb-4" />
            <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-2">No results found</h3>
            <p className="text-gray-500 dark:text-gray-400">Try a different search term.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {results.map((p: any) => (
              <div key={p.id} className="card p-4 hover:shadow-md transition-shadow cursor-pointer group" onClick={() => { window.location.href = `/post/${p.id}`; }}>
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-full overflow-hidden border border-gray-200 dark:border-gray-600 flex-shrink-0">
                    <img
                      src={p.author?.avatarUrl || `https://api.dicebear.com/7.x/avataaars/svg?seed=${p.authorId}`}
                      alt={p.author?.name || 'User'}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="text-sm font-bold text-gray-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">{p.title}</h3>
                    <p className="text-sm text-gray-600 dark:text-gray-300 line-clamp-2 mt-1">{p.contentMd}</p>
                    <div className="flex items-center gap-3 mt-2 text-xs text-gray-500 dark:text-gray-400">
                      <span>{p.category?.name || 'General'}</span>
                      <span>•</span>
                      <span>{p.score} points</span>
                      <span>•</span>
                      <span>{p._count?.comments || 0} comments</span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
