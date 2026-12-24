import "server-only";

import { requireAdminAction } from "@/lib/supabase/auth";
import { DEFAULT_PAGE_SIZE } from "@/lib/utils/constants";
import type { PaginatedResult, StudentProfile } from "@/types/database.types";

export interface StudentFilters {
  province?: string;
  district?: string;
  search?: string;
  page?: number;
  pageSize?: number;
}

function formatDbError(error: { code?: string; message?: string; hint?: string | null }) {
  const parts = [error.message || "Database query failed."];
  if (error.code) parts.push(`[${error.code}]`);
  if (error.hint) parts.push(`Hint: ${error.hint}`);
  return new Error(parts.join(" "));
}

/**
 * Read-only student listing. Never exposes passwords or auth secrets,
 * and intentionally provides NO delete mutation for student auth accounts.
 */
export async function listStudents(
  filters: StudentFilters = {}
): Promise<PaginatedResult<StudentProfile>> {
  const { supabase } = await requireAdminAction();
  const page = Math.max(1, filters.page ?? 1);
  const pageSize = Math.min(100, Math.max(1, filters.pageSize ?? DEFAULT_PAGE_SIZE));
  const from = (page - 1) * pageSize;
  const to = from + pageSize - 1;

  let query = supabase
    .from("profiles")
    .select(
      "id, username, full_name, province, district, subject_id, created_at",
      { count: "exact" }
    )
    .order("created_at", { ascending: false })
    .range(from, to);

  if (filters.province && filters.province !== "all") {
    query = query.eq("province", filters.province);
  }
  if (filters.district && filters.district !== "all") {
    query = query.eq("district", filters.district);
  }
  if (filters.search?.trim()) {
    const s = filters.search.trim();
    query = query.or(`username.ilike.%${s}%,full_name.ilike.%${s}%`);
  }

  const { data, count, error } = await query;
  if (error) throw formatDbError(error);

  const profiles = (data ?? []) as unknown as StudentProfile[];
  const subjectIds = Array.from(
    new Set(
      profiles
        .map((p) => p.subject_id)
        .filter((id): id is string => Boolean(id))
    )
  );

  const subjectMap = new Map<string, { id: string; code: string; name_en: string }>();
  if (subjectIds.length > 0) {
    const { data: subjects } = await supabase
      .from("subjects")
      .select("id, code, name_en")
      .in("id", subjectIds);
    (subjects ?? []).forEach((s) => subjectMap.set(s.id, s));
  }

  const total = count ?? 0;

  return {
    data: profiles.map((p) => ({
      ...p,
      subjects: p.subject_id
        ? subjectMap.get(p.subject_id) ?? null
        : null,
    })),
    total,
    page,
    pageSize,
    totalPages: Math.max(1, Math.ceil(total / pageSize)),
  };
}
