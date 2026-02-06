# Billing & Time Tracking

Full-stack app: **Django REST** backend + **Next.js** frontend (JWT auth, projects, time logs, Kanban, billing summary).

## Quick start (run both apps)

**Easiest:** From the project root (`interview`), run:

```powershell
.\run-both.ps1
```

This opens two terminal windows (backend + frontend). Then open **http://localhost:3001** in your browser.

---

**Or run manually:**

### 1. Backend (Django)

```powershell
cd interview_backend
# Optional: use a virtualenv and install deps
# pip install -r requirements.txt
# Set .env (see interview_backend/.env.example) — at least DATABASE_URL if using Supabase
python manage.py runserver
```

- API: **http://localhost:8000/api**
- Leave this terminal running.

### 2. Frontend (Next.js)

In a **second terminal**:

```powershell
cd interview_frontend
npm install
npm run dev
```

- App: **http://localhost:3001** (or the port shown if 3001 is in use)
- Create `.env.local` with `NEXT_PUBLIC_API_URL=http://localhost:8000/api` (see `.env.example`).

### 3. Use the app

1. Open **http://localhost:3001** in the browser.
2. Sign up or log in (JWT).
3. Create projects, add time logs, use the Kanban board, view billing summary.

## If the frontend won’t load

- **Port in use:** The dev script uses port **3001**. To use 3000, free it first:  
  `netstat -ano | findstr :3000` then `taskkill /PID <pid> /F`.
- **Stuck at “Starting…” or React Client Manifest errors:**  
  In `interview_frontend` run:
  ```powershell
  npm run clean
  npm run dev
  ```
- Run `npm run dev` from a normal PowerShell/CMD (not only from the IDE) if you see permission errors.

## Project layout

| Folder              | Stack        | Purpose                          |
|---------------------|-------------|-----------------------------------|
| `interview_backend/` | Django 5, DRF, JWT, PostgreSQL (Supabase) | REST API, auth, projects, time logs, billing |
| `interview_frontend/`| Next.js 14, React, Tailwind | Login, projects, Kanban, billing UI |

Backend details: `interview_backend/README.md` and `interview_backend/API.md`.
