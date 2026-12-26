# SchoolSync — School Management System (Frontend)

A full-featured, premium school management web app: a marketing landing page, complete auth flow, and a role-aware dashboard for managing students, teachers, classes, attendance, grades, fees, and announcements.

Built with **React 18 + TypeScript + Vite + Tailwind CSS**, and wired to the companion **`school-management-api`** backend (this folder sits beside it on the Desktop).

---

## Tech Stack

| Concern | Choice |
|---|---|
| Framework | React 18 + TypeScript |
| Build tool | Vite 5 |
| Styling | Tailwind CSS 3 (custom design tokens) |
| Routing | React Router v6 (lazy-loaded routes) |
| State | React Context (`AuthContext`, `ToastContext`) |
| HTTP | Axios with auth + refresh-token interceptors |
| Charts | Recharts |
| Icons | Lucide React |

---

## Getting Started

```bash
# 1. Install dependencies
npm install

# 2. (Optional) point at a different API — defaults to the school-management-api default
#    Edit .env:  VITE_API_BASE_URL=http://localhost:3000/api

# 3. Start the backend (school-management-api) on http://localhost:3000, then:
npm run dev          # → http://localhost:5173

# Other scripts
npm run build        # production build to dist/
npm run preview      # preview the production build
npm run typecheck    # tsc --noEmit
```

> The backend must be running on `localhost:3000` for data to load. Until then,
> data pages show a friendly "couldn't load" state with a retry — the UI itself
> is fully functional. The API's CORS default already allows `localhost:5173`.

---

## Verified against `school-management-api`

The service layer matches the backend's routes exactly:

- Envelope: `{ success, message, data, meta, timestamp }`
- Prefix: `/api` · Pagination meta: `{ page, limit, total, totalPages }`
- Auth: `/auth/login|register|logout|refresh-token|profile|change-password|forgot-password|reset-password|verify-email`
- Resources: `/students` (+ `/statistics`, `/class/:id`), `/teachers`, `/classes`,
  `/attendance` (+ `/bulk`, `/student/:id`, `/class/:id`, `/summary/:id`),
  `/grades` (+ `/student/:id`, `/gpa/:id`), `/fees` (+ `/summary`, `/overdue`, `/:id/pay`),
  `/announcements` (+ `/:id/publish`), `/dashboard/stats`

On a `401`, the Axios client transparently calls `/auth/refresh-token`, retries the
request, and on failure clears tokens and redirects to `/login`.

---

## Role-Based Access

| Area | Admin | Teacher | Student / Parent |
|---|---|---|---|
| Dashboard | ✅ Full stats | ✅ Limited | ✅ Personalised |
| Students | ✅ Manage | ✅ Read-only | ❌ |
| Teachers | ✅ Manage | ❌ | ❌ |
| Classes | ✅ Manage | ✅ Read-only | ❌ |
| Attendance | ✅ | ✅ Mark | ❌ |
| Grades | ✅ | ✅ Enter | ✅ View own |
| Fees | ✅ Manage | ❌ | ✅ Own only |
| Announcements | ✅ | ✅ | ✅ View |

Public sign-up only creates student and parent accounts. Admins add teachers in the app,
and the first admin is created with `npm run create-admin` in `school-management-api`.

Unauthorized routes render a **403** page. Guards live in
`src/components/layout/ProtectedRoute.tsx` (`ProtectedRoute`, `RoleGate`).

---

## Project Structure

```
src/
├── components/
│   ├── ui/           # Design-system kit (Button, Badge, DataTable, Modal, Drawer…)
│   ├── layout/       # Sidebar, TopHeader, DashboardLayout, Auth layouts, guards
│   ├── landing/      # Marketing landing-page sections
│   ├── dashboard/    # Stat cards + charts
│   └── <module>/     # Per-module forms (students, teachers, classes, fees…)
├── pages/            # Route screens
├── services/         # One file per API resource
├── context/          # AuthContext, ToastContext
├── lib/              # api.ts (axios), hooks.ts, utils.ts, constants.ts
└── types/            # Shared domain types
```

---

## Design System

- **Primary Blue** `#1877F2` · **Deep Navy** `#0A3D7A` · **Gold** `#F0A500`
- Signature **gold accent stripe** under active nav items, headings, and tabs.
- Unified badge colour system (status / type / priority / role) defined once in
  `src/components/ui/Badge.tsx` and reused everywhere.
- Fonts: **Inter** (UI) and **JetBrains Mono** (IDs, receipts, codes).

© 2026 SchoolSync. Built for educators, by educators.
