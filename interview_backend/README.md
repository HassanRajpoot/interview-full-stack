# Billing & Time Tracking – Backend (Django REST Framework)

Backend API for the Billing & Time Tracking System. Uses PostgreSQL (Supabase), JWT auth, and exposes REST endpoints under `/api/`.

## Setup

1. **Create virtual environment and install dependencies**

   ```bash
   cd interview_backend
   python -m venv venv
   # Windows:
   venv\Scripts\activate
   # macOS/Linux:
   source venv/bin/activate

   pip install -r requirements.txt
   ```

2. **Environment variables**

   Copy `.env.example` to `.env` and set:

   - `DATABASE_URL` – PostgreSQL connection string (e.g. Supabase).
   - `DJANGO_SECRET_KEY` – Secret key for Django (use a strong value in production).
   - `CORS_ORIGINS` – Allowed frontend origins (e.g. `http://localhost:3000`).

   Example:

   ```env
   DATABASE_URL=postgresql://postgres.xxx:password@aws-1-ap-northeast-1.pooler.supabase.com:6543/postgres?pgbouncer=true
   DJANGO_SECRET_KEY=your-secret-key
   CORS_ORIGINS=http://localhost:3000,http://127.0.0.1:3000
   ```

   **Note:** If migrations fail with Supabase pooler (e.g. pgbouncer), use the **direct** connection URL (port `5432`) for running migrations, then switch back to the pooler URL for the app.

3. **Run migrations**

   ```bash
   python manage.py migrate
   ```

4. **Create superuser (optional)**

   ```bash
   python manage.py createsuperuser
   ```

   Use email as the username when prompted.

5. **Run the server**

   ```bash
   python manage.py runserver 8000
   ```

   API base URL: `http://localhost:8000/api/`

## Frontend integration

Point the Next.js frontend to this backend:

- In the frontend `.env`:  
  `NEXT_PUBLIC_API_URL=http://localhost:8000/api`
- Start backend: `python manage.py runserver 8000`
- Start frontend: `npm run dev` (from `interview_frontend`)

## API overview

- **Auth:** `POST /api/auth/signup`, `POST /api/auth/login` (returns `accessToken` and `user`).
- **Projects:** `GET/POST /api/projects`, `GET/PATCH /api/projects/:id`, `POST /api/projects/:id/archive`.
- **Time logs:** `GET/POST /api/time-logs`, `GET/PATCH/DELETE /api/time-logs/:id`.
- **Billing:** `GET /api/projects/:id/billing-summary`.

All endpoints except auth require the header:  
`Authorization: Bearer <accessToken>`.

See [API.md](API.md) for full API documentation.

## Database schema

The application uses Django’s auth and content-type tables plus a custom `accounts_user` model. Below are the main tables and relationships.

To show a schema diagram in the README, save your diagram as `docs/database-schema.png` and add:  
`![Database schema](docs/database-schema.png)`

### Core tables

| Table | Description |
|-------|-------------|
| **accounts_user** | Custom user model: `id` (UUID, PK), `email`, `password`, `username`, `first_name`, `last_name`, `name`, `role`, `is_superuser`, `is_staff`, `is_active`, `date_joined`, `last_login` |
| **auth_permission** | Permissions: `id`, `name`, `content_type_id` (FK → django_content_type), `codename` |
| **auth_group** | Groups: `id`, `name` |
| **django_content_type** | Model metadata: `id`, `app_label`, `model` |
| **django_session** | Session data: `session_key` (PK), `session_data`, `expire_date` |
| **django_admin_log** | Admin action log: `id`, `action_time`, `object_id`, `object_repr`, `action_flag`, `change_message`, `content_type_id` (FK → django_content_type), `user_id` (FK → accounts_user) |

### Join tables (many-to-many)

| Table | Purpose |
|-------|---------|
| **accounts_user_user_permissions** | `user_id` (FK → accounts_user), `permission_id` (FK → auth_permission) |
| **accounts_user_groups** | `user_id` (FK → accounts_user), `group_id` (FK → auth_group) |

### Relationships

- `accounts_user_user_permissions.user_id` → `accounts_user.id`
- `accounts_user_user_permissions.permission_id` → `auth_permission.id`
- `accounts_user_groups.user_id` → `accounts_user.id`
- `accounts_user_groups.group_id` → `auth_group.id`
- `auth_permission.content_type_id` → `django_content_type.id`
- `django_admin_log.content_type_id` → `django_content_type.id`
- `django_admin_log.user_id` → `accounts_user.id`

Projects and time logs (see [ERD.md](ERD.md)) use separate tables: `projects_project`, `time_logs_timelog`, with FKs to `accounts_user`.

## Features

- JWT authentication; role-based access (admin vs employee).
- Projects: CRUD + archive (soft delete).
- Time logs: CRUD, validation (hours > 0, total ≤ 12 per day per user), pagination support.
- Billing summary cached for 30 seconds.
- DB indexes on projects (status) and time_logs (project, status, log_date, user).
- Input validation, authorization checks, and protected APIs.
