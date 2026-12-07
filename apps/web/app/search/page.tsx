'use client';

import { useState, useEffect } from 'react';
import { apiFetch } from '@/lib/api';
import { Navbar } from '@/components/navbar';
import { Search, User } from 'lucide-react';

export default function SearchPage() {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  async function search() {
    if (!query.trim()) return;
    setLoading(true);
    const data = await apiFetch(`/search/posts?q=${encodeURIComponent(query)}`);
    setResults(Array.isArray(data) ? data : data.items || []);
    setLoading(false);
  }

  useEffect(() => {
    if (query.trim()) search();
  }, [query]);

  return (
    <div className="max-w-4xl mx-auto pt-20 px-4 pb-12">
      <Navbar />
      <div className="mb-6">
        <div className="relative">
          <Search className="absolute left-3 top-3 w-4 h-4 text-slate-400" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && search()}
            className="w-full pl-10 pr-4 py-2 rounded-xl border border-slate-300 focus:ring-2 focus:ring-indigo-500 outline-none"
            placeholder="Search posts..."
          />
        </div>
      </div>

      <h1 className="text-2xl font-bold mb-4">Search Results ({results.length})</h1>

      {loading ? (
        <p className="text-slate-500">Searching...</p>
      ) : results.length === 0 ? (
        <p className="text-slate-500">No results found.</p>
      ) : (
        <div className="space-y-3">
          {results.map((p: any) => (
            <a key={p.id} href={`/post/${p.id}`} className="block p-4 rounded-2xl border border-slate-200 bg-white hover:shadow-lg transition">
              <h3 className="text-lg font-bold">{p.title}</h3>
              <p className="text-sm text-slate-600 line-clamp-2">{p.contentMd}</p>
              <div className="mt-2 flex items-center gap-4 text-xs text-slate-500">
                <span>{p.category.name}</span>
                <span>{p.score} points</span>
              </div>
            </a>
          ))}
        </div>
      )}
    </div>
  );
}
