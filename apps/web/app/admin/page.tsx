'use client';

import { useEffect, useState } from 'react';
import { apiFetch } from '@/lib/api';
import { Navbar } from '@/components/navbar';
import { useAuth } from '@/store/auth';
import { Users, Shield, CheckCircle2, AlertCircle } from 'lucide-react';

export default function AdminDashboard() {
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  if (user?.role !== 'ADMIN' && user?.role !== 'MOD') {
    return (
      <div className="max-w-xl mx-auto pt-20 px-4">
        <Navbar />
        <div className="bg-white p-8 rounded-2xl border border-slate-200 shadow-sm text-center">
          <AlertCircle className="w-12 h-12 mx-auto mb-4 text-red-500" />
          <h1 className="text-xl font-bold">Access Denied</h1>
          <p className="text-slate-600">You do not have permission to view the admin panel.</p>
        </div>
      </div>
    );
  }

  useEffect(() => {
    apiFetch('/analytics/stats').then((data: any) => {
      setStats(data);
      setLoading(false);
    });
  }, []);

  return (
    <div className="max-w-6xl mx-auto pt-20 px-4 pb-12">
      <Navbar />
      <h1 className="text-2xl font-bold mb-6">Admin Dashboard</h1>

      <div className="grid md:grid-cols-4 gap-6 mb-8">
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-xs font-semibold text-slate-500 uppercase">Total Users</div>
              <div className="text-2xl font-bold">{stats?.totalUsers || 0}</div>
            </div>
            <Users className="w-8 h-8 text-indigo-600" />
          </div>
        </div>
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-xs font-semibold text-slate-500 uppercase">Total Posts</div>
              <div className="text-2xl font-bold">{stats?.totalPosts || 0}</div>
            </div>
            <Shield className="w-8 h-8 text-indigo-600" />
          </div>
        </div>
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-xs font-semibold text-slate-500 uppercase">Total Comments</div>
              <div className="text-2xl font-bold">{stats?.totalComments || 0}</div>
            </div>
            <CheckCircle2 className="w-8 h-8 text-indigo-600" />
          </div>
        </div>
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-xs font-semibold text-slate-500 uppercase">Total Messages</div>
              <div className="text-2xl font-bold">{stats?.totalMessages || 0}</div>
            </div>
            <AlertCircle className="w-8 h-8 text-indigo-600" />
          </div>
        </div>
      </div>

      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
        <h3 className="text-lg font-bold mb-4">Quick Actions</h3>
        <div className="grid md:grid-cols-3 gap-4">
          <a href="/admin/users" className="px-4 py-3 rounded-xl border border-slate-200 hover:bg-indigo-50 text-indigo-600 font-medium">
            Manage Users
          </a>
          <a href="/admin/moderation" className="px-4 py-3 rounded-xl border border-slate-200 hover:bg-orange-50 text-orange-600 font-medium">
            Moderation Queue
          </a>
          <a href="/settings" className="px-4 py-3 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 font-medium">
            Settings
          </a>
        </div>
      </div>
    </div>
  );
}
