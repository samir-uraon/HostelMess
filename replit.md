# Workspace

## Overview

pnpm workspace monorepo using TypeScript. Each package manages its own dependencies.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (CJS bundle)

## Artifacts

### `artifacts/jusl-mess` — JUSL Boys Hostel Mess Website
- React + Vite frontend served at `/`
- Features: Home/Dashboard, Rate Meals, Notifications Board, Convener Portal, Admin Panel
- State management: zustand (for auth state)
- Routing: wouter

### `artifacts/api-server` — API Server
- Express 5 API server served at `/api`

## Structure

```text
artifacts-monorepo/
├── artifacts/              # Deployable applications
│   ├── jusl-mess/          # JUSL Hostel Mess website (React + Vite)
│   └── api-server/         # Express API server
├── lib/                    # Shared libraries
│   ├── api-spec/           # OpenAPI spec + Orval codegen config
│   ├── api-client-react/   # Generated React Query hooks
│   ├── api-zod/            # Generated Zod schemas from OpenAPI
│   └── db/                 # Drizzle ORM schema + DB connection
│       └── src/schema/
│           ├── conveners.ts
│           ├── meals.ts
│           ├── ratings.ts
│           └── notifications.ts
├── scripts/                # Utility scripts
├── pnpm-workspace.yaml
├── tsconfig.base.json
├── tsconfig.json
└── package.json
```

## Features

### JUSL Boys Hostel Mess Website

1. **Home Dashboard**: Today's meals with convener info, convener standings, notification bell
2. **Rate Meals**: Students can rate meals (1-5 stars) with optional name and comment
3. **Notifications Board**: View all notices; supports PDF/image file attachments
4. **Convener Portal**: Conveners log in (convenerId + password) to post/update daily meal routine
5. **Admin Panel**: Admin logs in (password: `jusl-admin-2024`) to manage conveners and notifications

### API Routes

- `GET/POST /api/conveners` — List / create conveners
- `PUT/DELETE /api/conveners/:id` — Update / delete convener
- `POST /api/convener/login` — Convener authentication
- `GET/POST /api/meals` — List / create meal entries (filter by date with `?date=YYYY-MM-DD`)
- `PUT /api/meals/:id` — Update meal
- `GET/POST /api/ratings` — List / submit ratings
- `GET /api/ratings/top-meals` — Top rated meals by ratingCount
- `GET /api/ratings/summary` — Per-convener rating summary
- `GET/POST /api/notifications` — List / create notifications
- `DELETE /api/notifications/:id` — Delete notification
- `POST /api/admin/login` — Admin authentication

## Convener Credentials (Seed Data)

| ID | Name | Section | Password |
|----|------|---------|----------|
| 1 | Md. Rakibul Islam | Block A | rakib123 |
| 2 | Md. Shahriar Hossain | Block B | shahriar123 |
| 3 | Md. Abdullah Al Mamun | Block C | mamun123 |

Admin password: `jusl-admin-2024`

## TypeScript & Composite Projects

Every package extends `tsconfig.base.json` which sets `composite: true`. The root `tsconfig.json` lists all packages as project references.

## Root Scripts

- `pnpm run build` — runs `typecheck` first, then recursively runs `build` in all packages
- `pnpm run typecheck` — runs `tsc --build --emitDeclarationOnly` using project references

## Packages

### `lib/db` (`@workspace/db`)

- `src/schema/conveners.ts` — Mess conveners table
- `src/schema/meals.ts` — Daily meal routine table
- `src/schema/ratings.ts` — Meal ratings table
- `src/schema/notifications.ts` — Notices/announcements table
- `pnpm --filter @workspace/db run push` — Push schema changes to DB
