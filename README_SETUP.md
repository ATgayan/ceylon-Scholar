# Ceylon Scholar Admin Dashboard — Setup Guide

A production-ready Next.js (App Router) admin console for managing all educational content in the **Ceylon Scholar** Flutter mobile application via your shared **Supabase** PostgreSQL database.

## 1. Environment Configuration

Copy `.env.example` to `.env.local` and supply your Supabase project credentials:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-supabase-anon-key
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

> **Security Note:** Never add or expose `SUPABASE_SERVICE_ROLE_KEY` in client code or `NEXT_PUBLIC_*` variables. All authorization is enforced via Supabase Auth, protected `public.admin_users` roles, and Row Level Security (RLS).

## 2. Database Migrations (Run in Supabase SQL Editor)

Execute these SQL files in order **without dropping or recreating your existing tables**:

1. `supabase/migrations/001_admin_security_and_rls.sql`
   - Creates protected `public.admin_users` and `public.activity_logs` tables.
   - Adds `public.is_admin()` / `public.is_super_admin()` helper functions.
   - Configures Row Level Security on `subjects`, `question_sets`, `questions`, `question_options`, `question_answers`, `notes`, and `profiles`.
2. `supabase/migrations/002_storage_buckets.sql`
   - Creates `question-images` and `note-images` buckets (5 MB limit, image MIME types only).
   - Grants public read access (for Flutter mobile rendering) and admin-only upload/update/delete policies.
3. `supabase/migrations/003_schema_reference_and_indexes.sql`
   - Lists the exact column schema expected by this dashboard and creates optional performance indexes.
   - Compare column names against your existing tables using the `information_schema.columns` query inside that file.

## 3. Bootstrap Your First Super Admin

Create an admin user in **Supabase → Authentication → Users**, copy the user's UUID, and run:

```sql
INSERT INTO public.admin_users (user_id, role, display_name)
VALUES ('YOUR-ADMIN-AUTH-USER-UUID', 'super_admin', 'Ceylon Scholar Admin');
```

Student accounts in `public.profiles` are **not** administrators and cannot sign into this portal or mutate content.

## 4. Run Locally

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) and sign in with your administrator credentials at `/login`.

## 5. Available Modules

- **Dashboard Overview (`/dashboard`)**: Live stats across all tables + Recharts analytics + recent questions, notes & activity log.
- **Subjects (`/dashboard/subjects`)**: Full CRUD with English/Sinhala names, search, details view, and dependent-content delete protection.
- **Past Papers (`/dashboard/past-papers`)**: `question_sets` where `set_type = 'past'`, year selection, publish toggle, duplicate paper + questions, filters.
- **Model Papers (`/dashboard/model-papers`)**: `question_sets` where `set_type = 'model'`, custom titles, publish toggle, duplicate, filters.
- **Questions (`/dashboard/questions`)**: Split-pane bilingual editor for MCQ (A–E options, single correct choice), Short Answer, Essay, image uploads, explanations, preview, and reordering.
- **Notes (`/dashboard/notes`)**: Tiptap rich text editor (headings, formatting, lists, tables, links, code blocks, image uploads to `note-images`), automatic `owner_id`, preview & publish toggles.
- **Students (`/dashboard/students`)**: Read-only `profiles` directory with search and province/district filtering. No auth secrets exposed and no student deletion.
- **Media Library (`/dashboard/media`)**: Browse, upload, copy URLs, and delete images across `question-images` and `note-images`.
- **Settings (`/dashboard/settings`)**: Update admin display name and inspect security/connection status.
