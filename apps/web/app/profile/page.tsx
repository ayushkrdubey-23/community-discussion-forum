'use client';

import { useEffect, useState } from 'react';
import { apiFetch } from '@/lib/api';
import { Navbar } from '@/components/navbar';
import { useAuth } from '@/store/auth';

export default function Profile() {
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [bio, setBio] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const { user: authUser, updateUser, logout } = useAuth();

  useEffect(() => {
    apiFetch('/users/me').then((data: any) => {
      setUser(data);
      setBio(data.profile?.bio || '');
      setLoading(false);
    }).catch(() => setLoading(false));
  }, []);

  async function saveProfile() {
    setError('');
    setSuccess('');
    try {
      const data = await apiFetch('/users/me/profile', {
        method: 'PATCH',
        body: JSON.stringify({ bio }),
      });
      updateUser({ ...data.user });
      setEditing(false);
      setSuccess('Profile updated successfully.');
    } catch (err: any) {
      setError(err.message || 'Failed to update profile');
    }
  }

  async function handleLogout() {
    try {
      await apiFetch('/auth/logout', { method: 'POST' });
    } catch {}
    logout();
    window.location.href = '/login';
  }

  if (loading) return <div className="pt-20 px-4">Loading...</div>;

  return (
    <div className="max-w-2xl mx-auto pt-20 px-4 pb-12">
      <Navbar />
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
        <div className="flex items-center gap-4 mb-6">
          <img
            src={user?.avatarUrl || 'https://api.dicebear.com/7.x/avataaars/svg?seed=' + user?.id}
            alt="Avatar"
            className="w-24 h-24 rounded-full border-4 border-indigo-100"
          />
          <div>
            <h1 className="text-2xl font-bold">{user?.name}</h1>
            <p className="text-slate-600">{user?.email}</p>
            <span className={`px-2 py-1 rounded-full text-xs font-medium ${user?.role === 'ADMIN' ? 'bg-purple-100 text-purple-700' : user?.role === 'MOD' ? 'bg-orange-100 text-orange-700' : 'bg-indigo-100 text-indigo-700'}`}>
              {user?.role}
            </span>
          </div>
        </div>

        {!editing ? (
          <div className="space-y-4">
            {user?.profile?.bio && (
              <div className="p-4 bg-slate-50 rounded-xl border border-slate-200">
                <p className="text-slate-700">{user.profile.bio}</p>
              </div>
            )}
            <button
              onClick={() => setEditing(true)}
              className="px-4 py-2 rounded-lg border border-slate-300 text-sm hover:bg-slate-50"
            >
              Edit Profile
            </button>
            <button
              onClick={handleLogout}
              className="px-4 py-2 rounded-lg bg-red-50 text-red-700 hover:bg-red-100 text-sm"
            >
              Sign Out
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Bio</label>
              <textarea
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                className="w-full border border-slate-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-indigo-500 outline-none h-32"
              />
            </div>
            {error && <div className="p-3 rounded-lg bg-red-50 text-red-700 text-sm">{error}</div>}
            {success && <div className="p-3 rounded-lg bg-green-50 text-green-700 text-sm">{success}</div>}
            <div className="flex gap-2">
              <button onClick={saveProfile} className="px-4 py-2 rounded-xl bg-indigo-600 text-white hover:bg-indigo-700">
                Save
              </button>
              <button onClick={() => setEditing(false)} className="px-4 py-2 rounded-xl border border-slate-300 text-slate-700 hover:bg-slate-50">
                Cancel
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
