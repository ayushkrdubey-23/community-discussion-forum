'use client';

import { useEffect, useState } from 'react';
import { apiFetch } from '@/lib/api';
import { Navbar } from '@/components/navbar';
import { BarChart, Bar, XAxis, YAxis, ResponsiveContainer, Tooltip } from 'recharts';

export default function Settings() {
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch('/analytics/stats').then((data: any) => {
      setStats(data);
      setLoading(false);
    });
  }, []);

  return (
    <div className="max-w-5xl mx-auto pt-20 px-4 pb-12">
      <Navbar />
      <h1 className="text-2xl font-bold mb-6">Platform Settings</h1>

      <div className="grid md:grid-cols-3 gap-6 mb-8">
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
          <div className="text-xs font-semibold text-slate-500 uppercase">Total Users</div>
          <div className="text-3xl font-bold">{stats?.totalUsers || 0}</div>
        </div>
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
          <div className="text-xs font-semibold text-slate-500 uppercase">Total Posts</div>
          <div className="text-3xl font-bold">{stats?.totalPosts || 0}</div>
        </div>
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
          <div className="text-xs font-semibold text-slate-500 uppercase">Total Messages</div>
          <div className="text-3xl font-bold">{stats?.totalMessages || 0}</div>
        </div>
      </div>

      {stats && (
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
          <h3 className="text-lg font-bold mb-4">Platform Statistics</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={[{ name: 'Users', value: stats.totalUsers }, { name: 'Posts', value: stats.totalPosts }, { name: 'Comments', value: stats.totalComments }, { name: 'Messages', value: stats.totalMessages }]}>
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="value" fill="#4f46e5" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}
    </div>
  );
}
