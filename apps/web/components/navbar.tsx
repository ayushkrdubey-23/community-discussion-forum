'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/store/auth';
import { useTheme } from '@/components/ui/theme-provider';
import {
  MessageSquare,
  Hash,
  Users,
  Shield,
  Bell,
  Bookmark,
  LogOut,
  Settings as SettingsIcon,
  Search,
  User as UserIcon,
} from 'lucide-react';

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

export function Navbar() {
  const { token, user, logout, refreshToken } = useAuth();
  const { theme, toggleTheme, resolvedTheme } = useTheme();
  const pathname = usePathname();

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 border-b border-gray-100 dark:border-gray-700 bg-white/80 dark:bg-gray-900/80 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2 font-bold text-xl tracking-tight">
          <Hash className="w-5 h-5 text-indigo-600 dark:text-indigo-400" /> Community
        </Link>

        <div className="flex items-center gap-2 hidden md:flex">
          {navItems.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                  active
                    ? 'bg-indigo-600 text-white'
                    : 'text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 border border-transparent'
                }`}
              >
                <item.icon className={`w-4 h-4 ${active ? 'text-white' : 'text-current'}`} />
                {item.label}
              </Link>
            );
          })}
          {token && user && (user.role === 'ADMIN' || user.role === 'MOD') ? (
            <Link
              href="/admin"
              className="px-3 py-2 rounded-lg text-sm font-medium transition-colors text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 border border-transparent"
            >
              <Shield className="w-4 h-4" />
              Admin
            </Link>
          ) : null}
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={toggleTheme}
            className="theme-toggle w-8 h-8 rounded-lg flex items-center justify-center transition-colors"
            aria-label="Toggle theme"
          >
            {resolvedTheme === 'dark' ? (
              <span className="w-4 h-4 text-yellow-500">☀️</span>
            ) : (
              <span className="w-4 h-4 text-gray-500">☾</span>
            )}
          </button>

          {token ? (
            <div className="flex items-center gap-2">
              <Link href="/new-post" className="btn-primary">
                New Post
              </Link>
              <div className="relative group">
                <button
                  onClick={logout}
                  className="flex items-center gap-2 px-3 py-2 text-sm font-medium text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
                >
                  <LogOut className="w-4 h-4 inline mr-1" /> Sign out
                </button>
                <span className="text-xs font-medium text-indigo-600 dark:text-indigo-400 capitalize">
                  {user?.role}
                </span>
              </div>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Link href="/login" className="px-3 py-2 rounded-lg text-sm font-medium border border-gray-300 dark:border-gray-600 text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors">
                Sign in
              </Link>
              <Link href="/register" className="btn-primary">
                Register
              </Link>
            </div>
          )}
        </div>

        <button className="md:hidden p-2 text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg">
          ☰
        </button>
      </div>
    </nav>
  );
}
