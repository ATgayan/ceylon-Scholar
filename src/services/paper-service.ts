import "server-only";

import { logAdminActivity, requireAdminAction } from "@/lib/supabase/auth";
import { DEFAULT_PAGE_SIZE } from "@/lib/utils/constants";
import type { PaginatedResult, QuestionSet, SetType } from "@/types/database.types";
import type { PaperInput } from "@/lib/validations/schemas";

export interface PaperFilters {
  setType?: SetType | "all";
  subjectId?: string;
  year?: number | null;
  status?: "all" | "published" | "draft";
  gradeLevel?: string;
  search?: string;
  page?: number;
  pageSize?: number;
}

export async function listPapers(
  filters: PaperFilters = {}
): Promise<PaginatedResult<QuestionSet>> {
  const { supabase } = await requireAdminAction();
  const page = Math.max(1, filters.page ?? 1);
  const pageSize = Math.min(100, Math.max(1, filters.pageSize ?? DEFAULT_PAGE_SIZE));
  const from = (page - 1) * pageSize;
  const to = from + pageSize - 1;

  let query = supabase
    .from("question_sets")
    .select(
      "id, subject_id, set_type, medium, title_en, title_si, exam_type, year, paper_number, grade_level, is_published, created_at, subjects(id, code, name_en, name_si)",
      { count: "exact" }
    )
    .order("year", { ascending: false, nullsFirst: false })
    .order("created_at", { ascending: false })
    .range(from, to);

  if (filters.setType && filters.setType !== "all") {
    query = query.eq("set_type", filters.setType);
  }
  if (filters.subjectId && filters.subjectId !== "all") {
    query = query.eq("subject_id", filters.subjectId);
  }
  if (filters.year) {
    query = query.eq("year", filters.year);
  }
  if (filters.status === "published") {
    query = query.eq("is_published", true);
  } else if (filters.status === "draft") {
    query = query.eq("is_published", false);
  }
  if (filters.gradeLevel && filters.gradeLevel !== "all") {
    query = query.eq("grade_level", filters.gradeLevel);
  }
  if (filters.search?.trim()) {
    const s = filters.search.trim();
    query = query.or(`title_en.ilike.%${s}%,title_si.ilike.%${s}%,paper_number.ilike.%${s}%`);
  }

  const { data, count, error } = await query;
  if (error) throw error;

  const papers = (data ?? []).map((p) => ({
    ...p,
    subjects: Array.isArray(p.subjects) ? p.subjects[0] ?? null : p.subjects ?? null,
  })) as QuestionSet[];

  const ids = papers.map((p) => p.id);
  const questionCounts = new Map<string, number>();

  if (ids.length > 0) {
    const { data: qRows } = await supabase
      .from("questions")
      .select("question_set_id")
      .in("question_set_id", ids);
    (qRows ?? []).forEach((q) => {
      questionCounts.set(
        q.question_set_id,
        (questionCounts.get(q.question_set_id) ?? 0) + 1
      );
    });
  }

  const total = count ?? 0;

  return {
    data: papers.map((p) => ({
      ...p,
      question_count: questionCounts.get(p.id) ?? 0,
    })),
    total,
    page,
    pageSize,
    totalPages: Math.max(1, Math.ceil(total / pageSize)),
  };
}

export async function getAllPapersSimple(
  setType?: SetType
): Promise<Pick<QuestionSet, "id" | "title_en" | "title_si" | "set_type" | "medium" | "year" | "subject_id">[]> {
  const { supabase } = await requireAdminAction();
  let query = supabase
    .from("question_sets")
    .select("id, title_en, title_si, set_type, medium, year, subject_id")
    .order("year", { ascending: false, nullsFirst: false })
    .order("title_en", { ascending: true });

  if (setType) {
    query = query.eq("set_type", setType);
  }

  const { data, error } = await query;
  if (error) throw error;
  return (data ?? []) as Pick<
    QuestionSet,
    "id" | "title_en" | "title_si" | "set_type" | "medium" | "year" | "subject_id"
  >[];
}

export async function getPaperById(id: string): Promise<QuestionSet | null> {
  const { supabase } = await requireAdminAction();
  const [paperRes, countRes] = await Promise.all([
    supabase
      .from("question_sets")
      .select(
        "id, subject_id, set_type, medium, title_en, title_si, exam_type, year, paper_number, grade_level, is_published, created_at, subjects(id, code, name_en, name_si)"
      )
      .eq("id", id)
      .maybeSingle(),
    supabase
      .from("questions")
      .select("id", { count: "exact", head: true })
      .eq("question_set_id", id),
  ]);

  if (paperRes.error) throw paperRes.error;
  if (!paperRes.data) return null;

  return {
    ...paperRes.data,
    subjects: Array.isArray(paperRes.data.subjects)
      ? paperRes.data.subjects[0] ?? null
      : paperRes.data.subjects ?? null,
    question_count: countRes.count ?? 0,
  } as QuestionSet;
}

export async function createPaper(input: PaperInput): Promise<QuestionSet> {
  const { supabase, admin } = await requireAdminAction();
  const resolvedTitleEn = input.title_en?.trim() || input.title_si?.trim() || "";
  const { data, error } = await supabase
    .from("question_sets")
    .insert({
      subject_id: input.subject_id,
      set_type: input.set_type,
      medium: input.medium,
      title_en: resolvedTitleEn,
      title_si: input.title_si || null,
      exam_type: input.exam_type,
      year: typeof input.year === "number" ? input.year : null,
      paper_number: typeof input.paper_number === "number" ? input.paper_number : 1,
      grade_level: typeof input.grade_level === "number" ? input.grade_level : null,
      is_published: input.is_published,
    })
    .select()
    .single();

  if (error) throw error;

  await logAdminActivity(supabase, admin, {
    action: "created",
    entity_type: "paper",
    entity_id: data.id,
    entity_title: data.title_en,
    metadata: { set_type: data.set_type, medium: data.medium, year: data.year },
  });

  return data as QuestionSet;
}

export async function updatePaper(id: string, input: PaperInput): Promise<QuestionSet> {
  const { supabase, admin } = await requireAdminAction();
  const resolvedTitleEn = input.title_en?.trim() || input.title_si?.trim() || "";
  const { data, error } = await supabase
    .from("question_sets")
    .update({
      subject_id: input.subject_id,
      set_type: input.set_type,
      medium: input.medium,
      title_en: resolvedTitleEn,
      title_si: input.title_si || null,
      exam_type: input.exam_type,
      year: typeof input.year === "number" ? input.year : null,
      paper_number: typeof input.paper_number === "number" ? input.paper_number : 1,
      grade_level: typeof input.grade_level === "number" ? input.grade_level : null,
      is_published: input.is_published,
    })
    .eq("id", id)
    .select()
    .single();

  if (error) throw error;

  await logAdminActivity(supabase, admin, {
    action: "updated",
    entity_type: "paper",
    entity_id: data.id,
    entity_title: data.title_en,
    metadata: { set_type: data.set_type },
  });

  return data as QuestionSet;
}

export async function togglePaperPublish(
  id: string,
  isPublished: boolean
): Promise<QuestionSet> {
  const { supabase, admin } = await requireAdminAction();
  const { data, error } = await supabase
    .from("question_sets")
    .update({
      is_published: isPublished,
    })
    .eq("id", id)
    .select()
    .single();

  if (error) throw error;

  await logAdminActivity(supabase, admin, {
    action: isPublished ? "published" : "unpublished",
    entity_type: "paper",
    entity_id: data.id,
    entity_title: data.title_en,
  });

  return data as QuestionSet;
}

export async function duplicatePaper(id: string): Promise<QuestionSet> {
  const { supabase, admin } = await requireAdminAction();

  const { data: original, error: fetchError } = await supabase
    .from("question_sets")
    .select("*")
    .eq("id", id)
    .single();

  if (fetchError || !original) {
    throw fetchError ?? new Error("Paper not found.");
  }

  // Create draft copy
  const { data: copy, error: insertError } = await supabase
    .from("question_sets")
    .insert({
      subject_id: original.subject_id,
      set_type: original.set_type,
      medium: original.medium ?? "en",
      title_en: `${original.title_en} (Copy)`,
      title_si: original.title_si ? `${original.title_si} (පිටපත)` : null,
      exam_type: original.exam_type,
      year: original.year,
      paper_number: original.paper_number,
      grade_level: original.grade_level,
      is_published: false,
    })
    .select()
    .single();

  if (insertError || !copy) throw insertError ?? new Error("Failed to duplicate paper.");

  // Clone questions, options, and answers
  const { data: origQuestions } = await supabase
    .from("questions")
    .select("*, question_options(*), question_answers(*)")
    .eq("question_set_id", id)
    .order("question_number", { ascending: true });

  for (const q of origQuestions ?? []) {
    const { data: newQ } = await supabase
      .from("questions")
      .insert({
        question_set_id: copy.id,
        question_number: q.question_number,
        question_en: q.question_en,
        question_si: q.question_si,
        question_type: q.question_type,
        marks: q.marks,
        image_path: q.image_path,
      })
      .select()
      .single();

    if (!newQ) continue;

    if (Array.isArray(q.question_options) && q.question_options.length > 0) {
      await supabase.from("question_options").insert(
        q.question_options.map((opt: Record<string, unknown>) => ({
          question_id: newQ.id,
          option_key: opt.option_key,
          option_en: opt.option_en,
          option_si: opt.option_si,
        }))
      );
    }

    const ans = Array.isArray(q.question_answers)
      ? q.question_answers[0]
      : q.question_answers;
    if (ans) {
      await supabase.from("question_answers").insert({
        question_id: newQ.id,
        correct_option_key: ans.correct_option_key,
        accepted_answer_en: ans.accepted_answer_en,
        accepted_answer_si: ans.accepted_answer_si,
        explanation_en: ans.explanation_en,
        explanation_si: ans.explanation_si,
      });
    }
  }

  await logAdminActivity(supabase, admin, {
    action: "duplicated",
    entity_type: "paper",
    entity_id: copy.id,
    entity_title: copy.title_en,
    metadata: { source_paper_id: id },
  });

  return copy as QuestionSet;
}

export async function deletePaper(id: string): Promise<void> {
  const { supabase, admin } = await requireAdminAction();
  const { data: existing } = await supabase
    .from("question_sets")
    .select("title_en")
    .eq("id", id)
    .maybeSingle();

  // Safely delete nested options, answers, and questions if FK cascade isn't set
  const { data: qIdsRows } = await supabase
    .from("questions")
    .select("id")
    .eq("question_set_id", id);

  const qIds = (qIdsRows ?? []).map((r) => r.id);
  if (qIds.length > 0) {
    await Promise.all([
      supabase.from("question_options").delete().in("question_id", qIds),
      supabase.from("question_answers").delete().in("question_id", qIds),
    ]);
    await supabase.from("questions").delete().eq("question_set_id", id);
  }

  const { error } = await supabase.from("question_sets").delete().eq("id", id);
  if (error) throw error;

  await logAdminActivity(supabase, admin, {
    action: "deleted",
    entity_type: "paper",
    entity_id: id,
    entity_title: existing?.title_en ?? id,
  });
}
