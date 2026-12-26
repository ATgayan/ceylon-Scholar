-- =============================================================================
-- Ceylon Scholar — Migration 004
-- Public Support, Account Deletion & Data Deletion Requests
-- =============================================================================

CREATE TABLE IF NOT EXISTS public.support_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  request_type text NOT NULL CHECK (request_type IN ('delete_account', 'delete_data', 'support')),
  email text NOT NULL,
  username text,
  data_categories text[] DEFAULT '{}'::text[],
  details text,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'in_progress', 'completed', 'rejected')),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_support_requests_created_at
  ON public.support_requests (created_at DESC);

ALTER TABLE public.support_requests ENABLE ROW LEVEL SECURITY;

-- Anyone (including mobile app users or web visitors) can submit a privacy or support request
DROP POLICY IF EXISTS "Public can submit support requests" ON public.support_requests;
CREATE POLICY "Public can submit support requests"
  ON public.support_requests
  FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);

-- Only verified administrators can view or manage submitted requests
DROP POLICY IF EXISTS "Admins can view support requests" ON public.support_requests;
CREATE POLICY "Admins can view support requests"
  ON public.support_requests
  FOR SELECT
  TO authenticated
  USING (public.is_admin());

DROP POLICY IF EXISTS "Admins can update support requests" ON public.support_requests;
CREATE POLICY "Admins can update support requests"
  ON public.support_requests
  FOR UPDATE
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());
