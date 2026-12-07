# 16. Frontend Guide

## Project Structure

```
apps/web/
├── app/                    # Next.js App Router pages
│   ├── (auth)/            # Authentication pages
│   │   ├── login/         # Sign in
│   │   ├── register/      # Sign up
│   │   ├── forgot-password/
│   │   └── reset-password/
│   ├── (main)/            # Main application pages
│   │   ├── page.tsx       # Home feed
│   │   ├── chat/          # Real-time chat
│   │   ├── profile/       # User profile
│   │   ├── notifications/ # Notifications
│   │   ├── bookmarks/     # Bookmarked posts
│   │   ├── search/        # Search results
│   │   ├── communities/   # Community listing
│   │   ├── settings/      # Platform settings
│   │   └── post/[id]/     # Post detail with comments
│   ├── admin/             # Admin panel
│   │   ├── page.tsx       # Admin dashboard
│   │   ├── users/         # User management
│   │   └── moderation/    # Moderation queue
│   ├── layout.tsx         # Root layout
│   ├── loading.tsx        # Loading skeleton
│   ├── error.tsx          # Error boundary
│   └── not-found.tsx      # 404 page
├── components/            # Reusable components
│   └── navbar.tsx         # Navigation bar
├── lib/                   # Utilities
│   └── api.ts             # API client with token refresh
├── store/                 # Zustand stores
│   └── auth.ts            # Authentication state
└── types/                 # Type declarations
    └── lucide-react.d.ts  # Icon types
```

## State Management

### Auth Store (Zustand)
- `token`: JWT access token
- `refreshToken`: Refresh token
- `user`: Current user profile
- `setAuth(token, refreshToken, user)`: Set auth state
- `logout()`: Clear auth state
- `updateUser(partial)`: Partial user update

## API Client

`apiFetch(path, opts)` wraps fetch with:
- Automatic Bearer token injection
- Automatic token refresh on 401
- Redirect to /login on auth failure
- JSON request/response handling

## Real-time Chat

Uses `socket.io-client` with JWT authentication. Connects to WS server, joins rooms, sends/receives messages, handles presence and typing.

## Styling

Tailwind CSS with indigo-600 primary color, slate background, rounded-xl components.
