-- =============================================================================
-- Ceylon Scholar Admin Dashboard — Migration 002
-- Supabase Storage Buckets & Secure Policies
-- =============================================================================

-- Create public-read buckets for Flutter app image rendering;
-- only verified admins can upload, update, or delete files.
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES
  (
    'question-images',
    'question-images',
    true,
    5242880, -- 5 MB
    ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/svg+xml']
  ),
  (
    'note-images',
    'note-images',
    true,
    5242880, -- 5 MB
    ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/svg+xml']
  )
ON CONFLICT (id) DO UPDATE
SET
  public = EXCLUDED.public,
  file_size_limit = EXCLUDED.file_size_limit,
  allowed_mime_types = EXCLUDED.allowed_mime_types;

-- Public read access so the Flutter mobile app and previews can display images
DROP POLICY IF EXISTS "Public read question and note images" ON storage.objects;
CREATE POLICY "Public read question and note images"
  ON storage.objects FOR SELECT
  USING (bucket_id IN ('question-images', 'note-images'));

-- Admin-only upload
DROP POLICY IF EXISTS "Admins can upload question and note images" ON storage.objects;
CREATE POLICY "Admins can upload question and note images"
  ON storage.objects FOR INSERT
  TO authenticated
  WITH CHECK (
    bucket_id IN ('question-images', 'note-images')
    AND public.is_admin()
  );

-- Admin-only update
DROP POLICY IF EXISTS "Admins can update question and note images" ON storage.objects;
CREATE POLICY "Admins can update question and note images"
  ON storage.objects FOR UPDATE
  TO authenticated
  USING (
    bucket_id IN ('question-images', 'note-images')
    AND public.is_admin()
  )
  WITH CHECK (
    bucket_id IN ('question-images', 'note-images')
    AND public.is_admin()
  );

-- Admin-only delete
DROP POLICY IF EXISTS "Admins can delete question and note images" ON storage.objects;
CREATE POLICY "Admins can delete question and note images"
  ON storage.objects FOR DELETE
  TO authenticated
  USING (
    bucket_id IN ('question-images', 'note-images')
    AND public.is_admin()
  );
