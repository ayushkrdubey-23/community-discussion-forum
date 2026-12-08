'use client';

import { useEffect, useState } from 'react';
import { apiFetch } from '@/lib/api';
import { Navbar } from '@/components/navbar';
import { useAuth } from '@/store/auth';
import { useToast } from '@/components/ui/toast-provider';
import {
  Users,
  Hash,
  Bookmark,
  Shield,
} from 'lucide-react';

export default function Profile() {
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [bio, setBio] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const { user: authUser, updateUser, logout } = useAuth();
  const { toast: showToast } = useToast();

  useEffect(() => {
    loadUser();
  }, []);

  async function loadUser() {
    try {
      const data = await apiFetch('/users/me');
      setUser(data);
      setBio(data.profile?.bio || '');
    } catch (err) {
      showToast({ title: 'Error', message: 'Failed to load profile', type: 'error' });
    } finally {
      setLoading(false);
    }
  }

  async function saveProfile() {
    setError('');
    setSuccess('');
    try {
      const data = await apiFetch('/users/me/profile', {
        method: 'PATCH',
        body: JSON.stringify({ bio }),
      });
      updateUser(data.user);
      setEditing(false);
      showToast({ title: 'Profile updated', type: 'success' });
    } catch (err: any) {
      setError(err.message || 'Failed to update profile');
      showToast({ title: 'Error', message: err.message, type: 'error' });
    }
  }

  async function handleLogout() {
    try {
      await apiFetch('/auth/logout', { method: 'POST' });
    } catch {}
    logout();
    window.location.href = '/login';
  }

  const roleConfig: Record<string, { color: string; bg: string }> = {
    ADMIN: { color: 'text-purple-600 dark:text-purple-400', bg: 'bg-purple-100 dark:bg-purple-900/30' },
    MOD: { color: 'text-orange-600 dark:text-orange-400', bg: 'bg-orange-100 dark:bg-orange-900/30' },
    MEMBER: { color: 'text-indigo-600 dark:text-indigo-400', bg: 'bg-indigo-100 dark:bg-indigo-900/30' },
  };

  const roleStyle = roleConfig[user?.role || 'MEMBER'];

  if (loading) {
    return (
      <div className="page-container">
        <Navbar />
        <div className="flex flex-col items-center justify-center py-20">
          <div className="w-8 h-8 animate-spin rounded-full border-2 border-indigo-600 dark:border-indigo-400 border-t-transparent" />
        </div>
      </div>
    );
  }

  return (
    <div className="page-container">
      <Navbar />
      <div className="max-w-3xl mx-auto">
        {!editing ? (
          <div className="card">
            <div className="p-6 sm:p-8">
              <div className="flex items-center gap-4 mb-6">
                <div className="w-16 h-16 rounded-full overflow-hidden border-4 border-gray-200 dark:border-gray-700">
                  <img
                    src={user?.avatarUrl || `https://api.dicebear.com/7.x/avataaars/svg?seed=${user?.id}`}
                    alt={user?.name}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div>
                  <h1 className="text-2xl font-bold text-gray-900 dark:text-white">{user?.name}</h1>
                  <p className="text-gray-500 dark:text-gray-400">{user?.email}</p>
                  <span className={`px-3 py-1 rounded-full text-xs font-bold ${roleStyle.color} ${roleStyle.bg}`}>
                    {user?.role}
                  </span>
                </div>
              </div>

              <div className="space-y-6">
                <div className="p-4 rounded-lg bg-gray-50 dark:bg-gray-800/50 border border-gray-200 dark:border-gray-700">
                  <h3 className="text-sm font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wider mb-3">Bio</h3>
                  <p className="text-gray-700 dark:text-gray-300">{user?.profile?.bio || 'No bio added yet.'}</p>
                </div>

                <div className="grid md:grid-cols-3 gap-6">
                  <div className="p-4 rounded-lg bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-center">
                    <div className="text-2xl font-bold text-gray-900 dark:text-white">0</div>
                    <div className="text-sm text-gray-500 dark:text-gray-400">Posts</div>
                  </div>
                  <div className="p-4 rounded-lg bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-center">
                    <div className="text-2xl font-bold text-gray-900 dark:text-white">0</div>
                    <div className="text-sm text-gray-500 dark:text-gray-400">Comments</div>
                  </div>
                  <div className="p-4 rounded-lg bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-center">
                    <div className="text-2xl font-bold text-gray-900 dark:text-white">0</div>
                    <div className="text-sm text-gray-500 dark:text-gray-400">Bookmarks</div>
                  </div>
                </div>

                <div className="flex items-center gap-4 pt-6 border-t border-gray-200 dark:border-gray-700">
<button
                    onClick={() => setEditing(true)}
                    className="btn-secondary px-6 py-2"
                  >
                    Edit Profile
                  </button>
                  <button
                    onClick={handleLogout}
                    className="px-4 py-2 rounded-lg bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-400 hover:bg-red-100 dark:hover:bg-red-800 transition-colors"
                  >
                    Sign Out
                  </button>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="card">
            <div className="p-6 sm:p-8">
              <div className="flex items-center justify-between mb-6">
                <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Edit Profile</h1>
                <button onClick={() => setEditing(false)} className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors">
                  Cancel
                </button>
              </div>
              <div className="space-y-4">
                <div>
                  <label className="label">Bio</label>
                  <textarea
                    value={bio}
                    onChange={(e) => setBio(e.target.value)}
                    className="input min-h-[150px]"
                    placeholder="Tell us about yourself..."
                  />
                </div>
                {error && (
                  <div className="p-3 rounded-lg bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-400 border border-red-100 dark:border-red-800 text-sm">
                    {error}
                  </div>
                )}
                {success && (
                  <div className="p-3 rounded-lg bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-400 border border-green-100 dark:border-green-800 text-sm">
                    {success}
                  </div>
                )}
                <div className="flex gap-3">
                  <button
                    onClick={saveProfile}
                    className="btn-primary px-6 py-2"
                  >
                    Save Changes
                  </button>
                  <button
                    onClick={() => setEditing(false)}
                    className="btn-secondary px-6 py-2"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

