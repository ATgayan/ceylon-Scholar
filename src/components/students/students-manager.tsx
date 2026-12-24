"use client";

import * as React from "react";
import { useRouter, useSearchParams } from "next/navigation";
import type { ColumnDef } from "@tanstack/react-table";
import { Eye, Search, ShieldCheck, Users } from "lucide-react";
import type { PaginatedResult, StudentProfile } from "@/types/database.types";
import {
  ALL_SRI_LANKA_DISTRICTS,
  SRI_LANKA_DISTRICTS,
  SRI_LANKA_PROVINCES,
} from "@/lib/utils/constants";
import { DataTable } from "@/components/tables/data-table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { EmptyState, PageHeader, SelectField } from "@/components/ui/data-display";
import {
  Modal,
  ModalContent,
  ModalDescription,
  ModalFooter,
  ModalHeader,
  ModalTitle,
} from "@/components/ui/overlays";
import { formatDate, formatDateTime } from "@/lib/utils/cn";

export function StudentsManager({
  initialData,
  initialFilters,
}: {
  initialData: PaginatedResult<StudentProfile>;
  initialFilters: { search: string; province: string; district: string };
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [search, setSearch] = React.useState(initialFilters.search);
  const [viewing, setViewing] = React.useState<StudentProfile | null>(null);
  const [isPending, startTransition] = React.useTransition();

  const availableDistricts =
    initialFilters.province && initialFilters.province !== "all"
      ? SRI_LANKA_DISTRICTS[initialFilters.province] ?? ALL_SRI_LANKA_DISTRICTS
      : ALL_SRI_LANKA_DISTRICTS;

  const navigate = (updates: Record<string, string | undefined>) => {
    const params = new URLSearchParams(searchParams.toString());
    Object.entries(updates).forEach(([k, v]) => {
      if (!v || v === "all") params.delete(k);
      else params.set(k, v);
    });
    if (!("page" in updates)) params.set("page", "1");
    startTransition(() => {
      router.push(`/dashboard/students?${params.toString()}`);
    });
  };

  const columns: ColumnDef<StudentProfile>[] = [
    {
      id: "student",
      header: "Student",
      cell: ({ row }) => (
        <div>
          <p className="font-medium text-slate-900">
            {row.original.full_name || "Unnamed Student"}
          </p>
          <p className="text-xs text-slate-500">
            @{row.original.username || "no-username"}
          </p>
        </div>
      ),
    },
    {
      accessorKey: "province",
      header: "Province",
      cell: ({ row }) => (
        <span className="text-sm text-slate-700">
          {row.original.province || "—"}
        </span>
      ),
    },
    {
      accessorKey: "district",
      header: "District",
      cell: ({ row }) => (
        <span className="text-sm text-slate-700">
          {row.original.district || "—"}
        </span>
      ),
    },
    {
      id: "subject",
      header: "Selected Subject",
      cell: ({ row }) =>
        row.original.subjects ? (
          <Badge variant="default">
            {row.original.subjects.code} · {row.original.subjects.name_en}
          </Badge>
        ) : (
          <span className="text-xs text-slate-400">Not selected</span>
        ),
    },
    {
      accessorKey: "created_at",
      header: "Registered",
      cell: ({ row }) => (
        <span className="text-xs text-slate-500">
          {formatDate(row.original.created_at)}
        </span>
      ),
    },
    {
      id: "actions",
      header: () => <div className="text-right">Profile</div>,
      cell: ({ row }) => (
        <div className="flex justify-end">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setViewing(row.original)}
          >
            <Eye className="h-4 w-4 text-slate-500" />
            View
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-5">
      <PageHeader
        title="Students"
        description="Read-only directory of registered Ceylon Scholar mobile app students."
        actions={
          <Badge variant="outline" className="gap-1.5 px-3 py-1.5 text-xs">
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-700" />
            Auth secrets protected &amp; deletion disabled
          </Badge>
        }
      />

      <div className="grid grid-cols-1 gap-3 rounded-xl border border-border bg-white p-4 sm:grid-cols-2 lg:grid-cols-4">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            navigate({ search });
          }}
          className="relative sm:col-span-2"
        >
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by username or full name..."
            className="pl-9"
          />
        </form>

        <SelectField
          value={initialFilters.province || "all"}
          onChange={(e) =>
            navigate({ province: e.target.value, district: "all" })
          }
          options={[
            { value: "all", label: "All Provinces" },
            ...SRI_LANKA_PROVINCES.map((p) => ({ value: p, label: p })),
          ]}
        />

        <SelectField
          value={initialFilters.district || "all"}
          onChange={(e) => navigate({ district: e.target.value })}
          options={[
            { value: "all", label: "All Districts" },
            ...availableDistricts.map((d) => ({ value: d, label: d })),
          ]}
        />
      </div>

      <DataTable
        columns={columns}
        data={initialData.data}
        loading={isPending}
        page={initialData.page}
        totalPages={initialData.totalPages}
        totalItems={initialData.total}
        pageSize={initialData.pageSize}
        onPageChange={(p) => navigate({ page: String(p) })}
        emptyState={
          <EmptyState
            icon={<Users className="h-5 w-5" />}
            title="No students found"
            description="Registered student profiles from the Flutter mobile application will appear here."
          />
        }
      />

      <Modal open={Boolean(viewing)} onOpenChange={(o) => !o && setViewing(null)}>
        <ModalContent>
          <ModalHeader>
            <ModalTitle>{viewing?.full_name || "Student Profile"}</ModalTitle>
            <ModalDescription>
              @{viewing?.username || "no-username"}
            </ModalDescription>
          </ModalHeader>
          {viewing && (
            <div className="grid grid-cols-2 gap-3 rounded-xl bg-slate-50 p-4 text-xs">
              <div>
                <p className="text-slate-500">Full Name</p>
                <p className="mt-0.5 font-medium text-slate-900">
                  {viewing.full_name || "—"}
                </p>
              </div>
              <div>
                <p className="text-slate-500">Username</p>
                <p className="mt-0.5 font-medium text-slate-900">
                  {viewing.username || "—"}
                </p>
              </div>
              <div>
                <p className="text-slate-500">Province</p>
                <p className="mt-0.5 font-medium text-slate-900">
                  {viewing.province || "—"}
                </p>
              </div>
              <div>
                <p className="text-slate-500">District</p>
                <p className="mt-0.5 font-medium text-slate-900">
                  {viewing.district || "—"}
                </p>
              </div>
              <div className="col-span-2">
                <p className="text-slate-500">Selected Subject</p>
                <p className="mt-0.5 font-medium text-slate-900">
                  {viewing.subjects
                    ? `${viewing.subjects.code} — ${viewing.subjects.name_en}`
                    : "Not selected"}
                </p>
              </div>
              <div className="col-span-2">
                <p className="text-slate-500">Registered Date</p>
                <p className="mt-0.5 font-medium text-slate-900">
                  {formatDateTime(viewing.created_at)}
                </p>
              </div>
            </div>
          )}
          <ModalFooter>
            <Button variant="outline" onClick={() => setViewing(null)}>
              Close
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>
    </div>
  );
}
