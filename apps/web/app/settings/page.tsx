'use client';

import { useEffect, useState } from 'react';
import { apiFetch } from '@/lib/api';
import { Navbar } from '@/components/navbar';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  ResponsiveContainer,
  Tooltip,
} from 'recharts';
import {
  Users,
  Hash,
  MessageSquare,
} from 'lucide-react';

export default function Settings() {
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [theme, setTheme] = useState<'light' | 'dark' | 'system'>('system');

  useEffect(() => {
    loadStats();
  }, []);

  async function loadStats() {
    try {
      const data = await apiFetch('/analytics/stats');
      setStats(data);
    } catch (err) {
      // Error handled by apiFetch
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="page-container">
      <Navbar />
      <div className="max-w-7xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Platform Settings</h1>
            <p className="text-gray-500 dark:text-gray-400">Manage your community experience</p>
          </div>
        </div>

        <div className="grid md:grid-cols-3 gap-6 mb-8">
          <StatCard
            title="Total Users"
            value={stats?.totalUsers || 0}
            icon={<Users className="w-5 h-5" />}
            color="bg-indigo-100 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400"
          />
          <StatCard
            title="Total Posts"
            value={stats?.totalPosts || 0}
            icon={<Hash className="w-5 h-5" />}
            color="bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400"
          />
          <StatCard
            title="Total Messages"
            value={stats?.totalMessages || 0}
            icon={<MessageSquare className="w-5 h-5" />}
            color="bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400"
          />
        </div>

        <div className="card mb-8">
          <div className="p-6 sm:p-8">
            <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-4">Appearance</h2>
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <span className="text-sm text-gray-600 dark:text-gray-300">☾</span>
                <span className="text-sm text-gray-600 dark:text-gray-300">Dark mode</span>
              </div>
              <div className="relative w-12 h-6 bg-gray-200 dark:bg-gray-700 rounded-full cursor-pointer transition-colors hover:bg-gray-300 dark:hover:bg-gray-600">
                <div
                  className="w-5 h-5 bg-white rounded-full shadow-md absolute top-0.5 left-0.5 transition-transform duration-300"
                  style={{ transform: 'translateX(6px)' }}
                />
              </div>
            </div>
          </div>
        </div>

        {stats && (
          <div className="card">
            <div className="p-6 sm:p-8">
              <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-6">Platform Activity</h2>
              <div className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={[
                    { name: 'Users', value: stats.totalUsers },
                    { name: 'Posts', value: stats.totalPosts },
                    { name: 'Comments', value: stats.totalComments },
                    { name: 'Messages', value: stats.totalMessages },
                  ]}>
                    <XAxis dataKey="name" />
                    <YAxis />
                    <Tooltip />
                    <Bar dataKey="value" fill="#4f46e5" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function StatCard({ title, value, icon, color }: { title: string; value: number; icon: any; color: string }) {
  return (
    <div className={`p-6 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 ${color}`}>
      <div className="flex items-center justify-between mb-4">
        <div className="w-8 h-8 rounded-lg bg-gray-100 dark:bg-gray-700 flex items-center justify-center text-gray-500 dark:text-gray-400">
          {icon}
        </div>
      </div>
      <div className="text-2xl font-bold text-gray-900 dark:text-white">{value}</div>
      <div className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">{title}</div>
    </div>
  );
}
