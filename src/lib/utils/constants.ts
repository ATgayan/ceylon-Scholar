import type { OptionKey, PaperMedium, QuestionType, SetType } from "@/types/database.types";

export const OPTION_KEYS: OptionKey[] = ["A", "B", "C", "D", "E"];

export const PAPER_MEDIUMS = [
  { value: "en", label: "English Medium" },
  { value: "si", label: "Sinhala Medium" },
] as const;

export const PAPER_MEDIUM_LABELS: Record<PaperMedium, string> = {
  en: "English",
  si: "Sinhala",
};

export const EXAM_TYPES = [
  { value: "AL", label: "G.C.E. A/L" },
  { value: "OL", label: "G.C.E. O/L" },
  { value: "Grade 5", label: "Grade 5 Scholarship" },
  { value: "Other", label: "Other" },
] as const;

export const GRADE_LEVELS = [{ value: 13, label: "A/L" }] as const;

export const SET_TYPE_LABELS: Record<SetType, string> = {
  past: "Past Paper",
  model: "Model Paper",
};

export const QUESTION_TYPE_LABELS: Record<QuestionType, string> = {
  mcq: "MCQ",
  short_answer: "Short Answer",
  essay: "Essay",
};

export const PAPER_NUMBERS = [{ value: 1, label: "MCQ Paper" }] as const;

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
