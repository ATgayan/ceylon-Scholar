-- =============================================================================
-- Ceylon Scholar Admin Dashboard — Migration 001
-- Admin Authorization System, Activity Logs & Row Level Security (RLS)
-- =============================================================================
-- IMPORTANT:
-- 1. Inspect your existing database tables before running this migration.
-- 2. This migration does NOT recreate or drop any existing tables or data.
-- 3. Do NOT allow users to self-assign rows in `public.admin_users`.
--    Insert the first super_admin manually via Supabase SQL Editor or Dashboard.
-- =============================================================================

-- 1. Protected admin roles table (separate from student `profiles` table)
CREATE TABLE IF NOT EXISTS public.admin_users (
  user_id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  role text NOT NULL DEFAULT 'editor' CHECK (role IN ('super_admin', 'editor')),
  display_name text,
  created_at timestamptz NOT NULL DEFAULT now(),
  created_by uuid REFERENCES auth.users(id) ON DELETE SET NULL
);

-- Enable RLS immediately (default deny-all for anonymous & ordinary users)
ALTER TABLE public.admin_users ENABLE ROW LEVEL SECURITY;

-- Helper function executed with SECURITY DEFINER so RLS policies can verify
-- admin status safely without recursive policy evaluation.
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.admin_users au
    WHERE au.user_id = auth.uid()
  );
$$;

CREATE OR REPLACE FUNCTION public.is_super_admin()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.admin_users au
    WHERE au.user_id = auth.uid()
      AND au.role = 'super_admin'
  );
$$;

-- Restrict execution permissions
REVOKE ALL ON FUNCTION public.is_admin() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.is_admin() TO authenticated;

REVOKE ALL ON FUNCTION public.is_super_admin() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.is_super_admin() TO authenticated;

-- Admin users table policies:
-- An authenticated user can only read their own admin record (to verify role).
-- Super admins can list and manage admin records.
-- No ordinary user can INSERT, UPDATE, or DELETE admin records.
DROP POLICY IF EXISTS "Admins can read own role or super admins read all" ON public.admin_users;
CREATE POLICY "Admins can read own role or super admins read all"
  ON public.admin_users
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id OR public.is_super_admin());

DROP POLICY IF EXISTS "Only super admins can insert admin users" ON public.admin_users;
CREATE POLICY "Only super admins can insert admin users"
  ON public.admin_users
  FOR INSERT
  TO authenticated
  WITH CHECK (public.is_super_admin());

DROP POLICY IF EXISTS "Only super admins can update admin users" ON public.admin_users;
CREATE POLICY "Only super admins can update admin users"
  ON public.admin_users
  FOR UPDATE
  TO authenticated
  USING (public.is_super_admin())
  WITH CHECK (public.is_super_admin());

DROP POLICY IF EXISTS "Only super admins can delete admin users" ON public.admin_users;
CREATE POLICY "Only super admins can delete admin users"
  ON public.admin_users
  FOR DELETE
  TO authenticated
  USING (public.is_super_admin());

-- =============================================================================
-- 2. Admin Activity Logs table (tracks content management actions)
-- =============================================================================
CREATE TABLE IF NOT EXISTS public.activity_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  admin_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  admin_email text,
  action text NOT NULL, -- e.g. 'created', 'updated', 'deleted', 'published', 'unpublished', 'duplicated'
  entity_type text NOT NULL, -- e.g. 'subject', 'paper', 'question', 'note', 'media'
  entity_id text,
  entity_title text NOT NULL,
  metadata jsonb DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_activity_logs_created_at
  ON public.activity_logs (created_at DESC);

ALTER TABLE public.activity_logs ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Admins can view activity logs" ON public.activity_logs;
CREATE POLICY "Admins can view activity logs"
  ON public.activity_logs
  FOR SELECT
  TO authenticated
  USING (public.is_admin());

DROP POLICY IF EXISTS "Admins can insert activity logs" ON public.activity_logs;
CREATE POLICY "Admins can insert activity logs"
  ON public.activity_logs
  FOR INSERT
  TO authenticated
  WITH CHECK (public.is_admin() AND admin_id = auth.uid());

-- =============================================================================
-- 3. Row Level Security on Existing Ceylon Scholar Tables
--    NOTE: Review policy names if your Flutter app already defines SELECT
--    policies. These policies ensure:
--      - Admins have full CRUD access to content tables.
--      - Students / Flutter app retain read access to published content.
--      - Ordinary users CANNOT modify subjects, papers, questions, options,
--        answers, or notes.
--      - Admins can read student profiles (read-only; cannot delete auth users).
-- =============================================================================

ALTER TABLE IF EXISTS public.subjects ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.question_sets ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.question_options ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.question_answers ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.notes ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.profiles ENABLE ROW LEVEL SECURITY;

-- subjects
DROP POLICY IF EXISTS "Public can read subjects" ON public.subjects;
CREATE POLICY "Public can read subjects"
  ON public.subjects FOR SELECT
  USING (true);

DROP POLICY IF EXISTS "Admins can manage subjects" ON public.subjects;
CREATE POLICY "Admins can manage subjects"
  ON public.subjects FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- question_sets
DROP POLICY IF EXISTS "Public can read published question_sets" ON public.question_sets;
CREATE POLICY "Public can read published question_sets"
  ON public.question_sets FOR SELECT
  USING (is_published = true OR public.is_admin());

DROP POLICY IF EXISTS "Admins can manage question_sets" ON public.question_sets;
CREATE POLICY "Admins can manage question_sets"
  ON public.question_sets FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- questions
DROP POLICY IF EXISTS "Public can read questions of published sets" ON public.questions;
CREATE POLICY "Public can read questions of published sets"
  ON public.questions FOR SELECT
  USING (
    public.is_admin()
    OR EXISTS (
      SELECT 1 FROM public.question_sets qs
      WHERE qs.id = questions.question_set_id
        AND qs.is_published = true
    )
  );

DROP POLICY IF EXISTS "Admins can manage questions" ON public.questions;
CREATE POLICY "Admins can manage questions"
  ON public.questions FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- question_options
DROP POLICY IF EXISTS "Public can read options of published questions" ON public.question_options;
CREATE POLICY "Public can read options of published questions"
  ON public.question_options FOR SELECT
  USING (
    public.is_admin()
    OR EXISTS (
      SELECT 1
      FROM public.questions q
      JOIN public.question_sets qs ON qs.id = q.question_set_id
      WHERE q.id = question_options.question_id
        AND qs.is_published = true
    )
  );

DROP POLICY IF EXISTS "Admins can manage question_options" ON public.question_options;
CREATE POLICY "Admins can manage question_options"
  ON public.question_options FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- question_answers
DROP POLICY IF EXISTS "Public can read answers of published questions" ON public.question_answers;
CREATE POLICY "Public can read answers of published questions"
  ON public.question_answers FOR SELECT
  USING (
    public.is_admin()
    OR EXISTS (
      SELECT 1
      FROM public.questions q
      JOIN public.question_sets qs ON qs.id = q.question_set_id
      WHERE q.id = question_answers.question_id
        AND qs.is_published = true
    )
  );

DROP POLICY IF EXISTS "Admins can manage question_answers" ON public.question_answers;
CREATE POLICY "Admins can manage question_answers"
  ON public.question_answers FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- notes
DROP POLICY IF EXISTS "Public can read published notes" ON public.notes;
CREATE POLICY "Public can read published notes"
  ON public.notes FOR SELECT
  USING (is_published = true OR public.is_admin());

DROP POLICY IF EXISTS "Admins can manage notes" ON public.notes;
CREATE POLICY "Admins can manage notes"
  ON public.notes FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- profiles (students read/update own profile; admins can read all profiles)
DROP POLICY IF EXISTS "Users can read own profile or admins read all" ON public.profiles;
CREATE POLICY "Users can read own profile or admins read all"
  ON public.profiles FOR SELECT
  TO authenticated
  USING (auth.uid() = id OR public.is_admin());

-- =============================================================================
-- BOOTSTRAP YOUR FIRST SUPER ADMIN (run manually once, replacing UUID):
-- =============================================================================
-- INSERT INTO public.admin_users (user_id, role, display_name)
-- VALUES ('00000000-0000-0000-0000-000000000000', 'super_admin', 'Ceylon Scholar Admin');
