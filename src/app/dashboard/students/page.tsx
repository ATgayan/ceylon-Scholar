import { Suspense } from "react";
import { getAuthState } from "@/lib/supabase/auth";
import { listStudents } from "@/services/student-service";
import { StudentsManager } from "@/components/students/students-manager";
import { Skeleton } from "@/components/ui/card";

export const metadata = {
  title: "Students",
};

async function StudentsContent({
  searchParams,
}: {
  searchParams: Promise<{
    search?: string;
    province?: string;
    district?: string;
    page?: string;
  }>;
}) {
  const auth = await getAuthState();
  if (!auth.isConfigured || !auth.admin) return null;

  const params = await searchParams;
  const search = params.search ?? "";
  const province = params.province ?? "all";
  const district = params.district ?? "all";
  const page = Number(params.page ?? "1") || 1;

  const data = await listStudents({ search, province, district, page });

  return (
    <StudentsManager
      initialData={data}
      initialFilters={{ search, province, district }}
    />
  );
}

export default function StudentsPage({
  searchParams,
}: {
  searchParams: Promise<{
    search?: string;
    province?: string;
    district?: string;
    page?: string;
  }>;
}) {
  return (
    <Suspense fallback={<Skeleton className="h-[520px] w-full rounded-xl" />}>
      <StudentsContent searchParams={searchParams} />
    </Suspense>
  );
}
