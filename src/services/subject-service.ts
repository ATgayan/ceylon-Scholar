import "server-only";

import { logAdminActivity, requireAdminAction } from "@/lib/supabase/auth";
import { DEFAULT_PAGE_SIZE } from "@/lib/utils/constants";
import type { PaginatedResult, Subject } from "@/types/database.types";
import type { SubjectInput } from "@/lib/validations/schemas";

export interface SubjectWithCounts extends Subject {
  paper_count: number;
  note_count: number;
}

export async function listSubjects(options?: {
  search?: string;
  page?: number;
  pageSize?: number;
}): Promise<PaginatedResult<SubjectWithCounts>> {
  const { supabase } = await requireAdminAction();
  const page = Math.max(1, options?.page ?? 1);
  const pageSize = Math.min(100, Math.max(1, options?.pageSize ?? DEFAULT_PAGE_SIZE));
  const search = options?.search?.trim();
  const from = (page - 1) * pageSize;
  const to = from + pageSize - 1;

  let query = supabase
    .from("subjects")
    .select("id, code, name_en, name_si, description, created_at", {
      count: "exact",
    })
    .order("name_en", { ascending: true })
    .range(from, to);

  if (search) {
    query = query.or(
      `name_en.ilike.%${search}%,name_si.ilike.%${search}%,code.ilike.%${search}%`
    );
  }

  const { data, count, error } = await query;
  if (error) throw error;

  const subjects = (data ?? []) as Subject[];
  const ids = subjects.map((s) => s.id);

  const paperCounts = new Map<string, number>();
  const noteCounts = new Map<string, number>();

  if (ids.length > 0) {
    const [papersRes, notesRes] = await Promise.all([
      supabase.from("question_sets").select("subject_id").in("subject_id", ids),
      supabase.from("notes").select("subject_id").in("subject_id", ids),
    ]);
    (papersRes.data ?? []).forEach((p) => {
      paperCounts.set(p.subject_id, (paperCounts.get(p.subject_id) ?? 0) + 1);
    });
    (notesRes.data ?? []).forEach((n) => {
      noteCounts.set(n.subject_id, (noteCounts.get(n.subject_id) ?? 0) + 1);
    });
  }

  const total = count ?? 0;

  return {
    data: subjects.map((s) => ({
      ...s,
      paper_count: paperCounts.get(s.id) ?? 0,
      note_count: noteCounts.get(s.id) ?? 0,
    })),
    total,
    page,
    pageSize,
    totalPages: Math.max(1, Math.ceil(total / pageSize)),
  };
}

export async function getAllSubjectsSimple(): Promise<
  Pick<Subject, "id" | "code" | "name_en" | "name_si">[]
> {
  const { supabase } = await requireAdminAction();
  const { data, error } = await supabase
    .from("subjects")
    .select("id, code, name_en, name_si")
    .order("name_en", { ascending: true });

  if (error) throw error;
  return data ?? [];
}

export async function getSubjectById(id: string): Promise<SubjectWithCounts | null> {
  const { supabase } = await requireAdminAction();
  const [subjectRes, papersCountRes, notesCountRes] = await Promise.all([
    supabase
      .from("subjects")
      .select("id, code, name_en, name_si, description, created_at")
      .eq("id", id)
      .maybeSingle(),
    supabase
      .from("question_sets")
      .select("id", { count: "exact", head: true })
      .eq("subject_id", id),
    supabase
      .from("notes")
      .select("id", { count: "exact", head: true })
      .eq("subject_id", id),
  ]);

  if (subjectRes.error) throw subjectRes.error;
  if (!subjectRes.data) return null;

  return {
    ...(subjectRes.data as Subject),
    paper_count: papersCountRes.count ?? 0,
    note_count: notesCountRes.count ?? 0,
  };
}

export async function createSubject(input: SubjectInput): Promise<Subject> {
  const { supabase, admin } = await requireAdminAction();
  const { data, error } = await supabase
    .from("subjects")
    .insert({
      code: input.code.toUpperCase(),
      name_en: input.name_en,
      name_si: input.name_si || null,
      description: input.description || null,
    })
    .select()
    .single();

  if (error) throw error;

  await logAdminActivity(supabase, admin, {
    action: "created",
    entity_type: "subject",
    entity_id: data.id,
    entity_title: `${data.code} — ${data.name_en}`,
  });

  return data as Subject;
}

export async function updateSubject(id: string, input: SubjectInput): Promise<Subject> {
  const { supabase, admin } = await requireAdminAction();
  const { data, error } = await supabase
    .from("subjects")
    .update({
      code: input.code.toUpperCase(),
      name_en: input.name_en,
      name_si: input.name_si || null,
      description: input.description || null,
    })
    .eq("id", id)
    .select()
    .single();

  if (error) throw error;

  await logAdminActivity(supabase, admin, {
    action: "updated",
    entity_type: "subject",
    entity_id: data.id,
    entity_title: `${data.code} — ${data.name_en}`,
  });

  return data as Subject;
}

export async function deleteSubject(id: string): Promise<void> {
  const { supabase, admin } = await requireAdminAction();

  // Check for dependent papers and notes to prevent accidental deletion
  const [papersRes, notesRes, subjectRes] = await Promise.all([
    supabase
      .from("question_sets")
      .select("id", { count: "exact", head: true })
      .eq("subject_id", id),
    supabase
      .from("notes")
      .select("id", { count: "exact", head: true })
      .eq("subject_id", id),
    supabase.from("subjects").select("code, name_en").eq("id", id).maybeSingle(),
  ]);

  const paperCount = papersRes.count ?? 0;
  const noteCount = notesRes.count ?? 0;

  if (paperCount > 0 || noteCount > 0) {
    const parts: string[] = [];
    if (paperCount > 0) parts.push(`${paperCount} paper${paperCount > 1 ? "s" : ""}`);
    if (noteCount > 0) parts.push(`${noteCount} note${noteCount > 1 ? "s" : ""}`);
    throw new Error(
      `Cannot delete this subject because it has ${parts.join(" and ")} attached. Remove or reassign dependent content first.`
    );
  }

  const { error } = await supabase.from("subjects").delete().eq("id", id);
  if (error) throw error;

  await logAdminActivity(supabase, admin, {
    action: "deleted",
    entity_type: "subject",
    entity_id: id,
    entity_title: subjectRes.data
      ? `${subjectRes.data.code} — ${subjectRes.data.name_en}`
      : id,
  });
}
