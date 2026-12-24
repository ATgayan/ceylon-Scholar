import { Suspense } from "react";
import { getAuthState } from "@/lib/supabase/auth";
import { listPapers } from "@/services/paper-service";
import { getAllSubjectsSimple } from "@/services/subject-service";
import { PapersManager } from "@/components/papers/papers-manager";
import { Skeleton } from "@/components/ui/card";

export const metadata = {
  title: "Past Papers",
};

async function PastPapersContent({
  searchParams,
}: {
  searchParams: Promise<{
    search?: string;
    subjectId?: string;
    year?: string;
    status?: string;
    page?: string;
  }>;
}) {
  const auth = await getAuthState();
  if (!auth.isConfigured || !auth.admin) return null;

  const params = await searchParams;
  const search = params.search ?? "";
  const subjectId = params.subjectId ?? "all";
  const year = params.year ?? "";
  const status = (params.status ?? "all") as "all" | "published" | "draft";
  const page = Number(params.page ?? "1") || 1;

  const [papersData, subjects] = await Promise.all([
    listPapers({
      setType: "past",
      search,
      subjectId,
      year: year ? Number(year) : null,
      status,
      page,
    }),
    getAllSubjectsSimple(),
  ]);

  return (
    <PapersManager
      setType="past"
      initialData={papersData}
      subjects={subjects}
      initialFilters={{ search, subjectId, year, status }}
    />
  );
}

export default function PastPapersPage({
  searchParams,
}: {
  searchParams: Promise<{
    search?: string;
    subjectId?: string;
    year?: string;
    status?: string;
    page?: string;
  }>;
}) {
  return (
    <Suspense fallback={<Skeleton className="h-[520px] w-full rounded-xl" />}>
      <PastPapersContent searchParams={searchParams} />
    </Suspense>
  );
}
