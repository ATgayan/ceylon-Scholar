-- =============================================================================
-- Ceylon Scholar Admin Dashboard — Migration 005
-- Add medium ('si' | 'en') to question_sets
-- =============================================================================

ALTER TABLE public.question_sets
  ADD COLUMN IF NOT EXISTS medium text NOT NULL DEFAULT 'en';

ALTER TABLE public.question_sets
  DROP CONSTRAINT IF EXISTS question_sets_medium_check;

ALTER TABLE public.question_sets
  ADD CONSTRAINT question_sets_medium_check CHECK (medium IN ('si', 'en'));
