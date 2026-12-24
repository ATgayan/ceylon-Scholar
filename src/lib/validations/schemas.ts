import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().trim().email("Please enter a valid email address."),
  password: z.string().min(6, "Password must be at least 6 characters."),
});

export type LoginInput = z.infer<typeof loginSchema>;

export const subjectSchema = z.object({
  code: z
    .string()
    .trim()
    .min(1, "Subject code is required.")
    .max(20, "Subject code must be 20 characters or fewer."),
  name_en: z
    .string()
    .trim()
    .min(2, "English subject name is required.")
    .max(120, "Subject name is too long."),
  name_si: z
    .string()
    .trim()
    .max(160, "Sinhala subject name is too long.")
    .optional()
    .or(z.literal("")),
  description: z
    .string()
    .trim()
    .max(1000, "Description must be 1000 characters or fewer.")
    .optional()
    .or(z.literal("")),
});

export type SubjectInput = z.infer<typeof subjectSchema>;

export const paperSchema = z
  .object({
    subject_id: z.string().uuid("Please select a valid subject."),
    set_type: z.enum(["past", "model"]),
    title_en: z
      .string()
      .trim()
      .min(3, "English title must be at least 3 characters.")
      .max(200, "English title is too long."),
    title_si: z
      .string()
      .trim()
      .max(250, "Sinhala title is too long.")
      .optional()
      .or(z.literal("")),
    exam_type: z.string().trim().min(1, "Exam type is required.").max(40),
    year: z
      .number()
      .int("Year must be a whole number.")
      .min(1970, "Enter a valid examination year (1970 or later).")
      .max(2100, "Enter a valid examination year.")
      .nullable()
      .optional(),
    paper_number: z
      .string()
      .trim()
      .max(60, "Paper number is too long.")
      .optional()
      .or(z.literal("")),
    grade_level: z
      .string()
      .trim()
      .max(60, "Grade level is too long.")
      .optional()
      .or(z.literal("")),
    is_published: z.boolean(),
  })
  .superRefine((data, ctx) => {
    if (data.set_type === "past" && (!data.year || typeof data.year !== "number")) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["year"],
        message: "Examination year is required for past papers.",
      });
    }
  });

export type PaperInput = z.infer<typeof paperSchema>;

export const questionOptionSchema = z.object({
  id: z.string().optional(),
  option_key: z.enum(["A", "B", "C", "D", "E"]),
  option_text_en: z.string().trim(),
  option_text_si: z.string().trim().optional().or(z.literal("")),
  is_correct: z.boolean(),
  order_index: z.number().int().min(0),
});

export const questionSchema = z
  .object({
    id: z.string().uuid().optional(),
    question_set_id: z.string().uuid("A valid paper is required."),
    question_number: z
      .number()
      .int("Question number must be a whole number.")
      .min(1, "Question number must be at least 1."),
    order_index: z.number().int().min(0),
    question_text_en: z
      .string()
      .trim()
      .min(2, "English question text is required."),
    question_text_si: z.string().trim().optional().or(z.literal("")),
    question_type: z.enum(["mcq", "short_answer", "essay"]),
    marks: z
      .number()
      .min(0, "Marks cannot be negative.")
      .max(1000, "Marks cannot exceed 1000."),
    image_path: z.string().trim().nullable().optional(),
    options: z.array(questionOptionSchema).optional(),
    accepted_answer_en: z.string().trim().optional().or(z.literal("")),
    accepted_answer_si: z.string().trim().optional().or(z.literal("")),
    explanation_en: z.string().trim().optional().or(z.literal("")),
    explanation_si: z.string().trim().optional().or(z.literal("")),
  })
  .superRefine((data, ctx) => {
    if (data.question_type === "mcq") {
      const options = data.options ?? [];
      const filledOptions = options.filter(
        (opt) => opt.option_text_en.trim().length > 0 || (opt.option_text_si?.trim().length ?? 0) > 0
      );
      if (filledOptions.length < 2) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["options"],
          message: "MCQ questions require at least 2 filled options.",
        });
      }
      const correctCount = options.filter((opt) => opt.is_correct).length;
      if (correctCount !== 1) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["options"],
          message: "Please select exactly one correct option for this MCQ.",
        });
      }
    }
  });

export type QuestionInput = z.infer<typeof questionSchema>;

export const noteSchema = z.object({
  subject_id: z.string().uuid("Please select a valid subject."),
  title: z
    .string()
    .trim()
    .min(3, "Title must be at least 3 characters.")
    .max(200, "Title must be 200 characters or fewer."),
  description: z
    .string()
    .trim()
    .max(500, "Description must be 500 characters or fewer.")
    .optional()
    .or(z.literal("")),
  content: z.string().min(1, "Note content cannot be empty."),
  is_published: z.boolean(),
});

export type NoteInput = z.infer<typeof noteSchema>;

export const adminProfileUpdateSchema = z.object({
  display_name: z
    .string()
    .trim()
    .min(2, "Display name must be at least 2 characters.")
    .max(80, "Display name is too long."),
});

export type AdminProfileUpdateInput = z.infer<typeof adminProfileUpdateSchema>;
