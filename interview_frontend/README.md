# Project Billing & Time Tracking — Frontend

Next.js + TypeScript frontend for the Billing & Time Tracking system. **Design and hooks only;** connect your own backend via environment variables.

## Features

- **Authentication (JWT):** Login, sign up, protected routes, role-based UI (Admin / Employee)
- **Projects:** List, create, update, archive (Admin); list and view (Employee)
- **Time tracking:** Add, edit, delete time logs; validation (positive hours, max 12 per day)
- **Kanban board:** Drag & drop (Todo → In Progress → Done) via [@hello-pangea/dnd](https://github.com/hello-pangea/dnd)
- **Billing summary:** Total hours, total amount, by user, by date (from API)

## Setup

1. **Install dependencies**

   ```bash
   npm install
   ```

2. **Environment**

   Copy `.env.example` to `.env.local` and set your API base URL:

   ```bash
   cp .env.example .env.local
   ```

   Edit `.env.local` (use port 8000 when running the Django backend):

   ```
   NEXT_PUBLIC_API_URL=http://localhost:8000/api
   ```

3. **Run dev server**

   ```bash
   npm run dev
   ```

   Open [http://localhost:3000](http://localhost:3000). You’ll be redirected to `/login`.

## Backend contract (for your API)

The app expects these endpoints and shapes. Implement them on your backend.

### Auth

- `POST /auth/login` — body: `{ email, password }` → `{ accessToken, user: { id, email, role } }`
- `POST /auth/signup` — body: `{ email, password, name?, role? }` → `{ accessToken, user }`
- All protected requests: `Authorization: Bearer <accessToken>`

### Projects

- `GET /projects` → `Project[]`
- `GET /projects/:id` → `Project`
- `POST /projects` — body: `{ name, description, billing_rate, status? }` → `Project`
- `PATCH /projects/:id` — body: partial project → `Project`
- `POST /projects/:id/archive` → 204 or 200

### Time logs

- `GET /time-logs?project_id=...&status=...&page=...&limit=...` → `TimeLog[]` or `{ items, total }`
- `POST /time-logs` — body: `{ project_id, hours, notes, log_date, status? }` → `TimeLog`
- `PATCH /time-logs/:id` — body: `{ hours?, notes?, log_date?, status? }` → `TimeLog`
- `DELETE /time-logs/:id` → 204 or 200

### Billing

- `GET /projects/:id/billing-summary` → `{ total_hours, total_amount, hours_by_user, hours_by_date }`

Types are in `src/types/index.ts`.

## Scripts

- `npm run dev` — development
- `npm run build` — production build
- `npm run start` — run production build
- `npm run lint` — ESLint

## Project structure

- `src/app/` — routes (login, signup, projects, project detail)
- `src/components/` — AuthGuard, TimeLogKanban, TimeLogForm, BillingSummary
- `src/hooks/` — useAuth, useProjects, useProject, useProjectMutations, useTimeLogs, useTimeLogMutations, useBillingSummary
- `src/lib/api.ts` — API client (getToken, setToken, api)
- `src/types/index.ts` — shared types
