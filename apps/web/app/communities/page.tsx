'use client';

import { useEffect, useState } from 'react';
import { apiFetch } from '@/lib/api';
import { Navbar } from '@/components/navbar';
import { Users, Hash } from 'lucide-react';

export default function Communities() {
  const [communities, setCommunities] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch('/communities').then((data: any) => {
      setCommunities(data);
      setLoading(false);
    });
  }, []);

  return (
    <div className="max-w-5xl mx-auto pt-20 px-4 pb-12">
      <Navbar />
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">Communities</h1>
      </div>

      {loading ? (
        <p className="text-slate-500">Loading...</p>
      ) : communities.length === 0 ? (
        <p className="text-slate-500">No communities found.</p>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {communities.map((c) => (
            <div key={c.id} className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
              <div className="flex items-center gap-3 mb-4">
                <Hash className="w-6 h-6 text-indigo-600" />
                <h3 className="text-lg font-bold">{c.name}</h3>
                {c.isPrivate && <span className="ml-auto text-xs bg-slate-100 text-slate-600 px-2 py-0.5 rounded">Private</span>}
              </div>
              {c.description && <p className="text-sm text-slate-600 mb-4">{c.description}</p>}
              <div className="flex items-center gap-2 text-xs text-slate-500">
                <Users className="w-4 h-4" />
                <span>{c._count.members} members</span>
                <span>{c._count.posts} posts</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
