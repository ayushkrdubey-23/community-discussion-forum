const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

export async function apiFetch(path: string, opts: RequestInit = {}): Promise<any> {
  const token = typeof localStorage !== 'undefined' ? localStorage.getItem('forum_token') : null;
  const refreshToken = typeof localStorage !== 'undefined' ? localStorage.getItem('forum_refresh_token') : null;

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(opts.headers as Record<string, string> || {}),
  };

  let res = await fetch(`${API_URL}${path}`, { ...opts, headers });

  if (res.status === 401 && refreshToken && !path.includes('/auth/refresh')) {
    try {
      const refreshRes = await fetch(`${API_URL}/auth/refresh`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ refreshToken }),
      });
      if (refreshRes.ok) {
        const data = await refreshRes.json();
        localStorage.setItem('forum_token', data.accessToken);
        localStorage.setItem('forum_refresh_token', data.refreshToken);
        headers['Authorization'] = `Bearer ${data.accessToken}`;
        res = await fetch(`${API_URL}${path}`, { ...opts, headers });
      } else {
        localStorage.removeItem('forum_token');
        localStorage.removeItem('forum_refresh_token');
        if (typeof window !== 'undefined') window.location.href = '/login';
      }
    } catch {
      localStorage.removeItem('forum_token');
      localStorage.removeItem('forum_refresh_token');
      if (typeof window !== 'undefined') window.location.href = '/login';
    }
  }

  if (!res.ok) {
    const err = await res.json().catch(() => ({ message: res.statusText }));
    throw new Error(err.message || `API error ${res.status}`);
  }
  return res.json();
}

export const WS_URL = process.env.NEXT_PUBLIC_WS_URL || 'ws://localhost:4001';
