import type { OptionKey, QuestionType, SetType } from "@/types/database.types";

export const OPTION_KEYS: OptionKey[] = ["A", "B", "C", "D", "E"];

export const EXAM_TYPES = [
  { value: "AL", label: "G.C.E. A/L" },
  { value: "OL", label: "G.C.E. O/L" },
  { value: "Grade 5", label: "Grade 5 Scholarship" },
  { value: "Other", label: "Other" },
] as const;

export const GRADE_LEVELS = [
  "Grade 12",
  "Grade 13",
  "Grade 12-13 (A/L)",
  "Grade 10",
  "Grade 11",
  "Grade 10-11 (O/L)",
  "Grade 9",
  "Grade 8",
  "Grade 7",
  "Grade 6",
] as const;

export const SET_TYPE_LABELS: Record<SetType, string> = {
  past: "Past Paper",
  model: "Model Paper",
};

export const QUESTION_TYPE_LABELS: Record<QuestionType, string> = {
  mcq: "MCQ",
  short_answer: "Short Answer",
  essay: "Essay",
};

export const PAPER_NUMBERS = [
  "Paper I",
  "Paper II",
  "Paper I (MCQ)",
  "Paper II (Structured & Essay)",
  "Part A",
  "Part B",
] as const;

export const SRI_LANKA_PROVINCES = [
  "Western",
  "Central",
  "Southern",
  "Northern",
  "Eastern",
  "North Western",
  "North Central",
  "Uva",
  "Sabaragamuwa",
] as const;

export const SRI_LANKA_DISTRICTS: Record<string, string[]> = {
  Western: ["Colombo", "Gampaha", "Kalutara"],
  Central: ["Kandy", "Matale", "Nuwara Eliya"],
  Southern: ["Galle", "Matara", "Hambantota"],
  Northern: ["Jaffna", "Kilinochchi", "Mannar", "Vavuniya", "Mullaitivu"],
  Eastern: ["Batticaloa", "Ampara", "Trincomalee"],
  "North Western": ["Kurunegala", "Puttalam"],
  "North Central": ["Anuradhapura", "Polonnaruwa"],
  Uva: ["Badulla", "Monaragala"],
  Sabaragamuwa: ["Ratnapura", "Kegalle"],
};

export const ALL_SRI_LANKA_DISTRICTS = Object.values(SRI_LANKA_DISTRICTS).flat().sort();

export const STORAGE_BUCKETS = {
  QUESTION_IMAGES: "question-images",
  NOTE_IMAGES: "note-images",
} as const;

export const MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024; // 5MB
export const ALLOWED_IMAGE_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
  "image/svg+xml",
];

export const DEFAULT_PAGE_SIZE = 10;

export const YEARS = Array.from({ length: 30 }, (_, i) => new Date().getFullYear() - i);
