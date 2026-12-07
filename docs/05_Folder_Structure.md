# 05. Folder Structure

```
community-discussion-forum/
├── apps/
│   ├── api/                    # NestJS Backend API
│   │   ├── src/
│   │   │   ├── app.module.ts   # Root module
│   │   │   ├── main.ts         # Entry point
│   │   │   ├── auth/           # Authentication module
│   │   │   ├── users/          # User management
│   │   │   ├── communities/    # Community management
│   │   │   ├── categories/     # Category management
│   │   │   ├── tags/           # Tag management
│   │   │   ├── posts/          # Post management
│   │   │   ├── comments/       # Comment management
│   │   │   ├── votes/          # Voting system
│   │   │   ├── bookmarks/      # Bookmark system
│   │   │   ├── chat/           # Chat API (rooms, messages)
│   │   │   ├── notifications/  # Notification system
│   │   │   ├── search/         # Search functionality
│   │   │   ├── moderation/     # Moderation tools
│   │   │   ├── uploads/        # File uploads
│   │   │   ├── analytics/      # Analytics
│   │   │   ├── jobs/           # Background jobs (pg-boss, PostgreSQL-backed)
│   │   │   │   ├── jobs.module.ts
│   │   │   │   ├── jobs.service.ts
│   │   │   │   └── jobs.controller.ts
│   │   │   ├── webhooks/       # Webhook management
│   │   │   ├── health/         # Health checks
│   │   │   ├── common/         # Shared guards, decorators
│   │   │   ├── config/         # Configuration
│   │   │   ├── database/       # Database config
│   │   │   └── prisma/         # Prisma service
│   │   ├── prisma/
│   │   │   ├── schema.prisma   # Database schema
│   │   │   ├── seed.ts         # Seed data
│   │   │   └── migrations/     # DB migrations
│   │   ├── test/               # Test files
│   │   ├── package.json
│   │   ├── Dockerfile
│   │   └── .env
│   │
│   ├── ws/                     # Socket.IO Gateway (in-memory adapter)
│   │   ├── server.ts           # WebSocket server
│   │   ├── package.json
│   │   ├── Dockerfile
│   │   └── .env
│   │
│   └── web/                    # Next.js Frontend
│       ├── app/
│       │   ├── (auth)/         # Auth pages (login, register, etc.)
│       │   ├── (main)/         # Main pages (feed, chat, profile, etc.)
│       │   ├── admin/          # Admin pages
│       │   ├── layout.tsx      # Root layout
│       │   ├── page.tsx        # Home page
│       │   ├── loading.tsx     # Loading UI
│       │   ├── error.tsx       # Error UI
│       │   └── not-found.tsx   # 404 page
│       ├── components/         # Reusable components
│       │   ├── navbar.tsx      # Navigation bar
│       │   └── ui/             # UI components
│       ├── lib/                # Utilities (api client)
│       ├── store/              # Zustand stores
│       ├── types/              # TypeScript declarations
│       ├── package.json
│       ├── Dockerfile
│       └── .env
│
├── packages/
│   └── shared/                 # Shared types and utilities
│       ├── types/
│       ├── constants/
│       └── validation/
│
├── infra/                      # Infrastructure
│   ├── docker-compose.yml      # Multi-service deployment
│   ├── seed.mjs                # Database seeding script
│   ├── docker/                 # Docker configs
│   ├── meilisearch/            # Meilisearch config
│   ├── minio/                  # MinIO config
│   └── scripts/                # Utility scripts
│
├── docs/                       # Documentation (23 files)
├── .env.example                # Environment template
├── .gitignore                  # Git ignore rules
├── README.md                   # Project README
├── CONTRIBUTING.md             # Contribution guide
├── SECURITY.md                 # Security policy
├── package.json                # Root package config
├── pnpm-workspace.yaml         # pnpm workspace config
└── turbo.json                  # Turborepo config (optional)
```
