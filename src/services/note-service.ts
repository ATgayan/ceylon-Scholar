import "server-only";

import { logAdminActivity, requireAdminAction } from "@/lib/supabase/auth";
import { DEFAULT_PAGE_SIZE } from "@/lib/utils/constants";
import type { Note, PaginatedResult } from "@/types/database.types";
import type { NoteInput } from "@/lib/validations/schemas";

export interface NoteFilters {
  subjectId?: string;
  status?: "all" | "published" | "draft";
  search?: string;
  page?: number;
  pageSize?: number;
}

export async function listNotes(
  filters: NoteFilters = {}
): Promise<PaginatedResult<Note>> {
  const { supabase } = await requireAdminAction();
  const page = Math.max(1, filters.page ?? 1);
  const pageSize = Math.min(100, Math.max(1, filters.pageSize ?? DEFAULT_PAGE_SIZE));
  const from = (page - 1) * pageSize;
  const to = from + pageSize - 1;

  let query = supabase
    .from("notes")
    .select(
      "id, subject_id, owner_id, title, description, content, is_published, created_at, updated_at, subjects(id, code, name_en, name_si)",
      { count: "exact" }
    )
    .order("updated_at", { ascending: false, nullsFirst: false })
    .order("created_at", { ascending: false })
    .range(from, to);

  if (filters.subjectId && filters.subjectId !== "all") {
    query = query.eq("subject_id", filters.subjectId);
  }
  if (filters.status === "published") {
    query = query.eq("is_published", true);
  } else if (filters.status === "draft") {
    query = query.eq("is_published", false);
  }
  if (filters.search?.trim()) {
    const s = filters.search.trim();
    query = query.or(`title.ilike.%${s}%,description.ilike.%${s}%`);
  }

  const { data, count, error } = await query;
  if (error) throw error;

  const total = count ?? 0;
  return {
    data: (data ?? []).map((n) => ({
      ...n,
      subjects: Array.isArray(n.subjects) ? n.subjects[0] ?? null : n.subjects ?? null,
    })) as Note[],
    total,
    page,
    pageSize,
    totalPages: Math.max(1, Math.ceil(total / pageSize)),
  };
}

export async function getNoteById(id: string): Promise<Note | null> {
  const { supabase } = await requireAdminAction();
  const { data, error } = await supabase
    .from("notes")
    .select(
      "id, subject_id, owner_id, title, description, content, is_published, created_at, updated_at, subjects(id, code, name_en, name_si)"
    )
    .eq("id", id)
    .maybeSingle();

  if (error) throw error;
  if (!data) return null;

  return {
    ...data,
    subjects: Array.isArray(data.subjects) ? data.subjects[0] ?? null : data.subjects ?? null,
  } as Note;
}

export async function createNote(input: NoteInput): Promise<Note> {
  const { supabase, admin } = await requireAdminAction();
  const { data, error } = await supabase
    .from("notes")
    .insert({
      subject_id: input.subject_id,
      owner_id: admin.id, // Always set to authenticated admin UUID
      title: input.title,
      description: input.description || null,
      content: input.content,
      is_published: input.is_published,
    })
    .select()
    .single();

  if (error) throw error;

  await logAdminActivity(supabase, admin, {
    action: "created",
    entity_type: "note",
    entity_id: data.id,
    entity_title: data.title,
  });

  return data as Note;
}

export async function updateNote(id: string, input: NoteInput): Promise<Note> {
  const { supabase, admin } = await requireAdminAction();
  const { data, error } = await supabase
    .from("notes")
    .update({
      subject_id: input.subject_id,
      title: input.title,
      description: input.description || null,
      content: input.content,
      is_published: input.is_published,
      updated_at: new Date().toISOString(),
    })
    .eq("id", id)
    .select()
    .single();

  if (error) throw error;

  await logAdminActivity(supabase, admin, {
    action: "updated",
    entity_type: "note",
    entity_id: data.id,
    entity_title: data.title,
  });

  return data as Note;
}

export async function toggleNotePublish(
  id: string,
  isPublished: boolean
): Promise<Note> {
  const { supabase, admin } = await requireAdminAction();
  const { data, error } = await supabase
    .from("notes")
    .update({
      is_published: isPublished,
      updated_at: new Date().toISOString(),
    })
    .eq("id", id)
    .select()
    .single();

  if (error) throw error;

  await logAdminActivity(supabase, admin, {
    action: isPublished ? "published" : "unpublished",
    entity_type: "note",
    entity_id: data.id,
    entity_title: data.title,
  });

  return data as Note;
}

export async function deleteNote(id: string): Promise<void> {
  const { supabase, admin } = await requireAdminAction();
  const { data: existing } = await supabase
    .from("notes")
    .select("title")
    .eq("id", id)
    .maybeSingle();

  const { error } = await supabase.from("notes").delete().eq("id", id);
  if (error) throw error;

  await logAdminActivity(supabase, admin, {
    action: "deleted",
    entity_type: "note",
    entity_id: id,
    entity_title: existing?.title ?? id,
  });
}
