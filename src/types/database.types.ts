export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type SetType = "past" | "model";
export type QuestionType = "mcq" | "short_answer" | "essay";
export type OptionKey = "A" | "B" | "C" | "D" | "E";
export type AdminRole = "super_admin" | "editor";

export interface Subject {
  id: string;
  code: string;
  name_en: string;
  name_si: string | null;
  description: string | null;
  created_at: string;
  updated_at?: string | null;
}

export interface QuestionSet {
  id: string;
  subject_id: string;
  set_type: SetType;
  title_en: string;
  title_si: string | null;
  exam_type: string;
  year: number | null;
  paper_number: string | null;
  grade_level: string | null;
  is_published: boolean;
  created_at: string;
  updated_at?: string | null;
  // Joined relation fields (optional)
  subjects?: Pick<Subject, "id" | "code" | "name_en" | "name_si"> | null;
  questions?: { count: number }[];
  question_count?: number;
}

export interface QuestionOption {
  id: string;
  question_id: string;
  option_key: OptionKey;
  option_text_en: string;
  option_text_si: string | null;
  is_correct: boolean;
  order_index: number;
}

export interface QuestionAnswer {
  id: string;
  question_id: string;
  accepted_answer_en: string | null;
  accepted_answer_si: string | null;
  explanation_en: string | null;
  explanation_si: string | null;
  updated_at?: string | null;
}

export interface Question {
  id: string;
  question_set_id: string;
  question_number: number;
  order_index: number;
  question_text_en: string;
  question_text_si: string | null;
  question_type: QuestionType;
  marks: number;
  image_path: string | null;
  created_at: string;
  updated_at?: string | null;
  // Joined relations (optional)
  question_options?: QuestionOption[];
  question_answers?: QuestionAnswer[] | QuestionAnswer | null;
  question_sets?: Pick<
    QuestionSet,
    "id" | "title_en" | "set_type" | "year" | "subject_id"
  > | null;
}

export interface Note {
  id: string;
  subject_id: string;
  owner_id: string | null;
  title: string;
  description: string | null;
  content: string;
  is_published: boolean;
  created_at: string;
  updated_at?: string | null;
  subjects?: Pick<Subject, "id" | "code" | "name_en" | "name_si"> | null;
}

export interface StudentProfile {
  id: string;
  username: string;
  full_name: string;
  subject_id: string | null;
  province: string;
  district: string;
  created_at: string;
  updated_at?: string | null;
  subjects?: Pick<Subject, "id" | "code" | "name_en"> | null;
}

export interface AdminUser {
  user_id: string;
  role: AdminRole;
  display_name: string | null;
  created_at: string;
  created_by: string | null;
}

export interface ActivityLog {
  id: string;
  admin_id: string | null;
  admin_email: string | null;
  action: string;
  entity_type: string;
  entity_id: string | null;
  entity_title: string;
  metadata: Json | null;
  created_at: string;
}

export interface Database {
  public: {
    Tables: {
      subjects: {
        Row: Subject;
        Insert: Omit<Subject, "id" | "created_at" | "updated_at"> & {
          id?: string;
        };
        Update: Partial<Omit<Subject, "id" | "created_at">>;
      };
      question_sets: {
        Row: Omit<QuestionSet, "subjects" | "questions" | "question_count">;
        Insert: Omit<
          QuestionSet,
          "id" | "created_at" | "updated_at" | "subjects" | "questions" | "question_count"
        > & { id?: string };
        Update: Partial<
          Omit<QuestionSet, "id" | "created_at" | "subjects" | "questions" | "question_count">
        >;
      };
      questions: {
        Row: Omit<Question, "question_options" | "question_answers" | "question_sets">;
        Insert: Omit<
          Question,
          "id" | "created_at" | "updated_at" | "question_options" | "question_answers" | "question_sets"
        > & { id?: string };
        Update: Partial<
          Omit<Question, "id" | "created_at" | "question_options" | "question_answers" | "question_sets">
        >;
      };
      question_options: {
        Row: QuestionOption;
        Insert: Omit<QuestionOption, "id"> & { id?: string };
        Update: Partial<Omit<QuestionOption, "id">>;
      };
      question_answers: {
        Row: QuestionAnswer;
        Insert: Omit<QuestionAnswer, "id" | "updated_at"> & { id?: string };
        Update: Partial<Omit<QuestionAnswer, "id">>;
      };
      notes: {
        Row: Omit<Note, "subjects">;
        Insert: Omit<Note, "id" | "created_at" | "updated_at" | "subjects"> & {
          id?: string;
        };
        Update: Partial<Omit<Note, "id" | "created_at" | "subjects">>;
      };
      profiles: {
        Row: Omit<StudentProfile, "subjects">;
        Insert: Partial<Omit<StudentProfile, "subjects">>;
        Update: Partial<Omit<StudentProfile, "subjects">>;
      };
      admin_users: {
        Row: AdminUser;
        Insert: Omit<AdminUser, "created_at">;
        Update: Partial<Omit<AdminUser, "user_id" | "created_at">>;
      };
      activity_logs: {
        Row: ActivityLog;
        Insert: Omit<ActivityLog, "id" | "created_at"> & { id?: string };
        Update: Partial<Omit<ActivityLog, "id" | "created_at">>;
      };
    };
  };
}

export interface PaginatedResult<T> {
  data: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface ActionResult<T = void> {
  success: boolean;
  data?: T;
  error?: string;
  fieldErrors?: Record<string, string[]>;
}
