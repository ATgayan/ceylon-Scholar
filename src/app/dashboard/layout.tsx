import { Suspense } from "react";
import { io } from "next/cache";
import { requireAdminPage } from "@/lib/supabase/auth";
import { AdminShell } from "@/components/layout/admin-shell";
import {
  AdminAccessDeniedNotice,
  SupabaseSetupNotice,
} from "@/components/layout/setup-banner";
import { Skeleton } from "@/components/ui/card";

function ShellFallback() {
  return (
    <div className="min-h-screen bg-background">
      <div className="fixed inset-y-0 left-0 hidden w-64 border-r border-border bg-white p-4 lg:block">
        <Skeleton className="mb-6 h-10 w-full" />
        <div className="space-y-2">
          {Array.from({ length: 8 }).map((_, i) => (
            <Skeleton key={i} className="h-9 w-full" />
          ))}
        </div>
      </div>
      <div className="lg:pl-64">
        <div className="flex h-16 items-center border-b border-border bg-white px-6">
          <Skeleton className="h-5 w-40" />
        </div>
        <div className="p-6">
          <Skeleton className="h-8 w-64" />
          <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-28 w-full rounded-xl" />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

async function AuthenticatedDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  await io();
  const auth = await requireAdminPage();

  if (!auth.isConfigured) {
    return (
      <AdminShell adminName="Setup Required" adminEmail="Unconfigured">
        <SupabaseSetupNotice />
      </AdminShell>
    );
  }

  if (!auth.admin) {
    return (
      <AdminShell adminName="Restricted" adminEmail={auth.user?.email}>
        <AdminAccessDeniedNotice email={auth.user?.email} error={auth.error} />
      </AdminShell>
    );
  }

  return (
    <AdminShell
      adminName={auth.admin.displayName}
      adminEmail={auth.admin.email}
      adminRole={auth.admin.role}
    >
      {children}
    </AdminShell>
  );
}

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Suspense fallback={<ShellFallback />}>
      <AuthenticatedDashboardLayout>{children}</AuthenticatedDashboardLayout>
    </Suspense>
  );
}
