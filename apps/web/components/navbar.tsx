'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/store/auth';
import { MessageSquare, Hash, Users, Shield, Bell, Bookmark, LogOut, Settings as SettingsIcon, Search, User as UserIcon } from 'lucide-react';

export function Navbar() {
  const { token, user, logout, refreshToken } = useAuth();
  const pathname = usePathname();

  const navItems = [
    { href: '/', label: 'Feed', icon: Hash },
    { href: '/chat', label: 'Chat', icon: MessageSquare },
    { href: '/communities', label: 'Communities', icon: Users },
    { href: '/search', label: 'Search', icon: Search },
    { href: '/bookmarks', label: 'Bookmarks', icon: Bookmark },
    { href: '/notifications', label: 'Notifications', icon: Bell },
    { href: '/profile', label: 'Profile', icon: UserIcon },
    { href: '/settings', label: 'Settings', icon: SettingsIcon },
  ];

  const adminItems = [
    { href: '/admin', label: 'Admin', icon: Shield },
  ];

  return (
    <nav className="fixed top-0 w-full border-b bg-white/80 backdrop-blur z-50">
      <div className="max-w-6xl mx-auto px-4 h-14 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2 font-bold text-xl tracking-tight">
          <Hash className="w-5 h-5 text-indigo-600" /> Community
        </Link>
        <div className="flex items-center gap-1">
          {token ? navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={`px-3 py-1.5 rounded-lg text-sm font-medium transition ${
                pathname === item.href
                  ? 'bg-indigo-600 text-white'
                  : 'text-slate-600 hover:bg-slate-100 border border-transparent hover:border-slate-200'
              }`}
            >
              <item.icon className={`w-4 h-4 ${pathname === item.href ? 'text-white' : 'text-current'}`} />
              {item.label}
            </Link>
          )) : null}
          {token && user && (user.role === 'ADMIN' || user.role === 'MOD') ? adminItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="px-3 py-1.5 rounded-lg text-sm font-medium text-slate-600 hover:bg-slate-100 border border-transparent hover:border-slate-200"
            >
              <item.icon className="w-4 h-4" />
              {item.label}
            </Link>
          )) : null}
          {token ? (
            <div className="flex items-center gap-2 pl-4 border-l border-slate-200">
              <Link href="/new-post" className="px-3 py-1.5 rounded-lg text-sm font-medium border border-slate-200 hover:bg-slate-100">
                New Post
              </Link>
              <button onClick={logout} className="text-sm text-slate-600 hover:text-slate-900">
                <LogOut className="w-4 h-4 inline mr-1" /> Sign out
              </button>
              <span className="text-xs font-medium text-indigo-600 capitalize">{user?.role}</span>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Link href="/login" className="px-3 py-1.5 rounded-lg text-sm font-medium border border-slate-200 hover:bg-slate-100">
                Sign in
              </Link>
              <Link href="/register" className="px-3 py-1.5 rounded-lg bg-indigo-600 text-white text-sm font-medium hover:bg-indigo-700">
                Register
              </Link>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
}
