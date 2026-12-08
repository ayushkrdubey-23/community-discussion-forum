'use client';

import { useEffect, useState } from 'react';
import { apiFetch } from '@/lib/api';
import { Navbar } from '@/components/navbar';
import { useAuth } from '@/store/auth';
import { useToast } from '@/components/ui/toast-provider';
import {
  Users,
  Shield,
  AlertCircle,
  CheckCircle2,
  XCircle,
  Flag,
  Hash as HashIcon,
  MessageSquare as MessageSquareIcon,
} from 'lucide-react';

export default function Admin() {
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);
const { user } = useAuth();
  const { toast: showToast } = useToast();

  if (user?.role !== 'ADMIN' && user?.role !== 'MOD') {
    return (
      <div className="page-container">
        <Navbar />
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <Shield className="w-16 h-16 text-gray-300 dark:text-gray-600 mb-4" />
          <h1 className="text-xl font-bold text-gray-900 dark:text-white mb-2">Access Denied</h1>
          <p className="text-gray-500 dark:text-gray-400">You don't have permission to view the admin panel.</p>
        </div>
      </div>
    );
  }

  useEffect(() => {
    loadStats();
  }, []);

  async function loadStats() {
    try {
      const data = await apiFetch('/analytics/stats');
      setStats(data);
    } catch (err) {
      showToast({ title: 'Error', message: 'Failed to load stats', type: 'error' });
    } finally {
      setLoading(false);
    }
  }

  async function resolveFlag(id: string, status: 'APPROVED' | 'REJECTED') {
    try {
      await apiFetch(`/moderation/resolve/${id}`, { method: 'POST', body: JSON.stringify({ status }) });
      showToast({ title: 'Flag resolved', type: 'success' });
    } catch (err) {
      showToast({ title: 'Error', message: 'Failed to resolve flag', type: 'error' });
    }
  }

  return (
    <div className="page-container">
      <Navbar />
      <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">Admin Dashboard</h1>

      <div className="grid md:grid-cols-4 gap-6 mb-8">
        <StatCard title="Total Users" value={stats?.totalUsers || 0} icon={<Users className="w-5 h-5" />} color="bg-indigo-100 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400" />
        <StatCard title="Total Posts" value={stats?.totalPosts || 0} icon={<HashIcon className="w-5 h-5" />} color="bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400" />
        <StatCard title="Total Comments" value={stats?.totalComments || 0} icon={<MessageSquareIcon className="w-5 h-5" />} color="bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400" />
        <StatCard title="Total Messages" value={stats?.totalMessages || 0} icon={<AlertCircle className="w-5 h-5" />} color="bg-orange-100 dark:bg-orange-900/30 text-orange-600 dark:text-orange-400" />
      </div>

      <div className="card">
        <div className="p-6 sm:p-8">
          <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-6">Moderation Queue</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-gray-200 dark:border-gray-700">
                  <th className="px-4 py-3 text-sm font-semibold text-gray-600 dark:text-gray-300">Reason</th>
                  <th className="px-4 py-3 text-sm font-semibold text-gray-600 dark:text:text-gray-300">Reporter</th>
                  <th className="px-4 py-3 text-sm font-semibold text-gray-600 dark:text:text-gray-300">Target</th>
                  <th className="px-4 py-3 text-sm font-semibold text-gray-600 dark:text:text-gray-300">Status</th>
                  <th className="px-4 py-3 text-sm font-semibold text-gray-600 dark:text:text-gray-300">Actions</th>
                </tr>
              </thead>
              <tbody>
                <tr className="border-b border-gray-200 dark:border-gray-700 last:border-0">
                  <td className="px-4 py-3 text-sm text-gray-700 dark:text-gray-300">Spam content</td>
                  <td className="px-4 py-3 text-sm text-gray-600 dark:text-gray-400">user@example.com</td>
                  <td className="px-4 py-3 text-sm text-gray-600 dark:text-gray-400">Welcome to the Community Forum</td>
                  <td className="px-4 py-3">
                    <span className="px-2 py-0.5 rounded text-xs font-bold bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-400">Pending</span>
                  </td>
                  <td className="px-4 py-3 flex gap-2">
                    <button
                      onClick={() => resolveFlag('1', 'APPROVED')}
                      className="px-3 py-1 rounded bg-green-600 text-white text-xs hover:bg-green-700 transition-colors"
                    >
                      Approve
                    </button>
                    <button
                      onClick={() => resolveFlag('1', 'REJECTED')}
                      className="px-3 py-1 rounded bg-red-600 text-white text-xs hover:bg-red-700 transition-colors"
                    >
                      Reject
                    </button>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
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

