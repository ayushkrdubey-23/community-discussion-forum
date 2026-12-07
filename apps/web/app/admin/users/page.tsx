'use client';

import { useEffect, useState } from 'react';
import { apiFetch } from '@/lib/api';
import { Navbar } from '@/components/navbar';
import { useAuth } from '@/store/auth';
import { User, Ban, CheckCircle } from 'lucide-react';

export default function AdminUsers() {
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  if (user?.role !== 'ADMIN') {
    return (
      <div className="max-w-xl mx-auto pt-20 px-4">
        <Navbar />
        <div className="bg-white p-8 rounded-2xl border border-slate-200 shadow-sm text-center">
          <h1 className="text-xl font-bold">Access Denied</h1>
          <p className="text-slate-600">Admin access required.</p>
        </div>
      </div>
    );
  }

  useEffect(() => {
    apiFetch('/users').then((data: any) => {
      setUsers(data);
      setLoading(false);
    });
  }, []);

  async function banUser(id: string, reason: string) {
    if (!reason) return alert('Reason required');
    await apiFetch(`/users/${id}/ban`, { method: 'POST', body: JSON.stringify({ reason }) });
    setUsers((prev) => prev.map((u) => u.id === id ? { ...u, isBanned: true, banReason: reason } : u));
  }

  async function unbanUser(id: string) {
    await apiFetch(`/users/${id}/unban`, { method: 'POST' });
    setUsers((prev) => prev.map((u) => u.id === id ? { ...u, isBanned: false, banReason: null } : u));
  }

  return (
    <div className="max-w-4xl mx-auto pt-20 px-4 pb-12">
      <Navbar />
      <h1 className="text-2xl font-bold mb-6">User Management</h1>

      {loading ? (
        <p className="text-slate-500">Loading...</p>
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b bg-slate-50">
                <th className="p-4 font-semibold text-slate-600">Name</th>
                <th className="p-4 font-semibold text-slate-600">Email</th>
                <th className="p-4 font-semibold text-slate-600">Role</th>
                <th className="p-4 font-semibold text-slate-600">Status</th>
                <th className="p-4 font-semibold text-slate-600">Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.id} className="border-b last:border-0">
                  <td className="p-4">{u.name}</td>
                  <td className="p-4 text-slate-600">{u.email}</td>
                  <td className="p-4">
                    <span className={`px-2 py-0.5 rounded text-xs font-medium ${u.role === 'ADMIN' ? 'bg-purple-100 text-purple-700' : u.role === 'MOD' ? 'bg-orange-100 text-orange-700' : 'bg-indigo-100 text-indigo-700'}`}>
                      {u.role}
                    </span>
                  </td>
                  <td className="p-4">
                    {u.isBanned ? (
                      <span className="px-2 py-0.5 rounded text-xs font-medium bg-red-100 text-red-700">Banned</span>
                    ) : (
                      <span className="px-2 py-0.5 rounded text-xs font-medium bg-green-100 text-green-700">Active</span>
                    )}
                  </td>
                  <td className="p-4">
                    {u.isBanned ? (
                      <button
                        onClick={() => unbanUser(u.id)}
                        className="px-3 py-1 rounded bg-green-600 text-white text-xs hover:bg-green-700"
                      >
                        Unban
                      </button>
                    ) : (
                      <>
                        <button
                          onClick={() => {
                            const reason = prompt('Ban reason:');
                            if (reason) banUser(u.id, reason);
                          }}
                          className="px-3 py-1 rounded bg-red-600 text-white text-xs hover:bg-red-700 mr-2"
                        >
                          Ban
                        </button>
                        <button
                          onClick={() => {
                            const role = prompt('New role (ADMIN/MOD/MEMBER):');
                            if (role) apiFetch(`/users/${u.id}/role`, {
                              method: 'PATCH',
                              body: JSON.stringify({ role }),
                            });
                          }}
                          className="px-3 py-1 rounded bg-indigo-600 text-white text-xs hover:bg-indigo-700"
                        >
                          Change Role
                        </button>
                      </>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
