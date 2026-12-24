import { Suspense } from "react";
import { getAuthState } from "@/lib/supabase/auth";
import { listNotes } from "@/services/note-service";
import { getAllSubjectsSimple } from "@/services/subject-service";
import { NotesManager } from "@/components/notes/notes-manager";
import { Skeleton } from "@/components/ui/card";

export const metadata = {
  title: "Notes",
};

async function NotesContent({
  searchParams,
}: {
  searchParams: Promise<{
    search?: string;
    subjectId?: string;
    status?: string;
    page?: string;
  }>;
}) {
  const auth = await getAuthState();
  if (!auth.isConfigured || !auth.admin) return null;

  const params = await searchParams;
  const search = params.search ?? "";
  const subjectId = params.subjectId ?? "all";
  const status = (params.status ?? "all") as "all" | "published" | "draft";
  const page = Number(params.page ?? "1") || 1;

  const [notesData, subjects] = await Promise.all([
    listNotes({ search, subjectId, status, page }),
    getAllSubjectsSimple(),
  ]);

  return (
    <NotesManager
      initialData={notesData}
      subjects={subjects}
      initialFilters={{ search, subjectId, status }}
    />
  );
}

export default function NotesPage({
  searchParams,
}: {
  searchParams: Promise<{
    search?: string;
    subjectId?: string;
    status?: string;
    page?: string;
  }>;
}) {
  return (
    <Suspense fallback={<Skeleton className="h-[520px] w-full rounded-xl" />}>
      <NotesContent searchParams={searchParams} />
    </Suspense>
  );
}
