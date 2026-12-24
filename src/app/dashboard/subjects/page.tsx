import { Suspense } from "react";
import { getAuthState } from "@/lib/supabase/auth";
import { listSubjects } from "@/services/subject-service";
import { SubjectsManager } from "@/components/subjects/subjects-manager";
import { Skeleton } from "@/components/ui/card";

export const metadata = {
  title: "Subjects",
};

async function SubjectsContent({
  searchParams,
}: {
  searchParams: Promise<{ search?: string; page?: string }>;
}) {
  const auth = await getAuthState();
  if (!auth.isConfigured || !auth.admin) return null;

  const params = await searchParams;
  const search = params.search ?? "";
  const page = Number(params.page ?? "1") || 1;
  const data = await listSubjects({ search, page });

  return <SubjectsManager initialData={data} initialSearch={search} />;
}

export default function SubjectsPage({
  searchParams,
}: {
  searchParams: Promise<{ search?: string; page?: string }>;
}) {
  return (
    <Suspense fallback={<Skeleton className="h-[460px] w-full rounded-xl" />}>
      <SubjectsContent searchParams={searchParams} />
    </Suspense>
  );
}
