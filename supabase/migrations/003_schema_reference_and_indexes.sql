-- =============================================================================
-- Ceylon Scholar Admin Dashboard — Migration 003
-- Optional Performance Indexes & Schema Compatibility Checklist
-- =============================================================================
-- Run ONLY after verifying column names against your existing database using:
--
--   SELECT table_name, column_name, data_type, is_nullable
--   FROM information_schema.columns
--   WHERE table_schema = 'public'
--     AND table_name IN (
--       'subjects', 'question_sets', 'questions',
--       'question_options', 'question_answers', 'notes', 'profiles'
--     )
--   ORDER BY table_name, ordinal_position;
--
-- Expected columns consumed by this dashboard (see src/types/database.types.ts):
--
-- 1. subjects:
--    id (uuid PK), code (text), name_en (text), name_si (text),
--    description (text), created_at (timestamptz), updated_at (timestamptz)
--
-- 2. question_sets:
--    id (uuid PK), subject_id (uuid FK -> subjects.id),
--    set_type (text: 'past' | 'model'), title_en (text), title_si (text),
--    exam_type (text: 'AL' | 'OL' | ...), year (int), paper_number (text),
--    grade_level (text), is_published (bool), created_at, updated_at
--
-- 3. questions:
--    id (uuid PK), question_set_id (uuid FK -> question_sets.id),
--    question_number (int), order_index (int),
--    question_text_en (text), question_text_si (text),
--    question_type (text: 'mcq' | 'short_answer' | 'essay'),
--    marks (numeric/int), image_path (text nullable),
--    created_at, updated_at
--
-- 4. question_options:
--    id (uuid PK), question_id (uuid FK -> questions.id),
--    option_key (text: 'A' | 'B' | 'C' | 'D' | 'E'),
--    option_text_en (text), option_text_si (text),
--    is_correct (bool), order_index (int)
--
-- 5. question_answers:
--    id (uuid PK), question_id (uuid UNIQUE FK -> questions.id),
--    accepted_answer_en (text), accepted_answer_si (text),
--    explanation_en (text), explanation_si (text),
--    updated_at
--
-- 6. notes:
--    id (uuid PK), subject_id (uuid FK -> subjects.id),
--    owner_id (uuid FK -> auth.users.id),
--    title (text), description (text), content (text),
--    is_published (bool), created_at, updated_at
--
-- 7. profiles:
--    id (uuid PK -> auth.users.id), username (varchar 50), full_name (varchar 150),
--    subject_id (uuid nullable FK -> subjects.id), province (varchar 100),
--    district (varchar 100), created_at (timestamptz), updated_at (timestamptz)
-- =============================================================================

-- Useful indexes for fast server-side filtering and pagination
CREATE INDEX IF NOT EXISTS idx_question_sets_subject_type
  ON public.question_sets (subject_id, set_type, is_published);

CREATE INDEX IF NOT EXISTS idx_question_sets_year
  ON public.question_sets (year DESC);

CREATE INDEX IF NOT EXISTS idx_questions_set_order
  ON public.questions (question_set_id, order_index ASC, question_number ASC);

CREATE INDEX IF NOT EXISTS idx_question_options_question
  ON public.question_options (question_id, order_index ASC);

CREATE INDEX IF NOT EXISTS idx_notes_subject_published
  ON public.notes (subject_id, is_published, updated_at DESC);

CREATE INDEX IF NOT EXISTS idx_profiles_province_district
  ON public.profiles (province, district);
