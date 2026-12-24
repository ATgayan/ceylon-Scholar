"use client";

import * as React from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import type { ColumnDef } from "@tanstack/react-table";
import {
  BookOpen,
  Eye,
  Loader2,
  Pencil,
  Plus,
  Search,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import { subjectSchema, type SubjectInput } from "@/lib/validations/schemas";
import {
  deleteSubjectAction,
  saveSubjectAction,
} from "@/app/actions/content-actions";
import type { SubjectWithCounts } from "@/services/subject-service";
import type { PaginatedResult } from "@/types/database.types";
import { DataTable } from "@/components/tables/data-table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/card";
import { Input, Label, Textarea } from "@/components/ui/input";
import { EmptyState, PageHeader } from "@/components/ui/data-display";
import {
  ConfirmDialog,
  Modal,
  ModalContent,
  ModalDescription,
  ModalFooter,
  ModalHeader,
  ModalTitle,
} from "@/components/ui/overlays";
import { formatDate } from "@/lib/utils/cn";

export function SubjectsManager({
  initialData,
  initialSearch = "",
}: {
  initialData: PaginatedResult<SubjectWithCounts>;
  initialSearch?: string;
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [search, setSearch] = React.useState(initialSearch);
  const [isPending, startTransition] = React.useTransition();

  const [formOpen, setFormOpen] = React.useState(false);
  const [editing, setEditing] = React.useState<SubjectWithCounts | null>(null);
  const [viewing, setViewing] = React.useState<SubjectWithCounts | null>(null);
  const [deleting, setDeleting] = React.useState<SubjectWithCounts | null>(null);
  const [deleteLoading, setDeleteLoading] = React.useState(false);

  const form = useForm<SubjectInput>({
    resolver: zodResolver(subjectSchema),
    defaultValues: { code: "", name_en: "", name_si: "", description: "" },
  });

  const navigateWithParams = (next: { search?: string; page?: number }) => {
    const params = new URLSearchParams(searchParams.toString());
    if (next.search !== undefined) {
      if (next.search) params.set("search", next.search);
      else params.delete("search");
      params.set("page", "1");
    }
    if (next.page !== undefined) {
      params.set("page", String(next.page));
    }
    startTransition(() => {
      router.push(`/dashboard/subjects?${params.toString()}`);
    });
  };

  const openCreate = () => {
    setEditing(null);
    form.reset({ code: "", name_en: "", name_si: "", description: "" });
    setFormOpen(true);
  };

  const openEdit = (subject: SubjectWithCounts) => {
    setEditing(subject);
    form.reset({
      code: subject.code,
      name_en: subject.name_en,
      name_si: subject.name_si ?? "",
      description: subject.description ?? "",
    });
    setFormOpen(true);
  };

  const handleSave = async (values: SubjectInput) => {
    const res = await saveSubjectAction(values, editing?.id);
    if (!res.success) {
      toast.error(res.error ?? "Failed to save subject.");
      return;
    }
    toast.success(editing ? "Subject updated successfully." : "Subject created successfully.");
    setFormOpen(false);
    router.refresh();
  };

  const handleDelete = async () => {
    if (!deleting) return;
    setDeleteLoading(true);
    const res = await deleteSubjectAction(deleting.id);
    setDeleteLoading(false);
    if (!res.success) {
      toast.error(res.error ?? "Could not delete subject.");
      return;
    }
    toast.success(`Deleted "${deleting.name_en}".`);
    setDeleting(null);
    router.refresh();
  };

  const columns: ColumnDef<SubjectWithCounts>[] = [
    {
      accessorKey: "code",
      header: "Code",
      cell: ({ row }) => (
        <Badge variant="default" className="font-mono uppercase">
          {row.original.code}
        </Badge>
      ),
    },
    {
      accessorKey: "name_en",
      header: "Subject Name",
      cell: ({ row }) => (
        <div>
          <p className="font-medium text-slate-900">{row.original.name_en}</p>
          {row.original.name_si && (
            <p className="text-xs text-slate-500">{row.original.name_si}</p>
          )}
        </div>
      ),
    },
    {
      accessorKey: "description",
      header: "Description",
      cell: ({ row }) => (
        <p className="max-w-xs truncate text-xs text-slate-500">
          {row.original.description || "—"}
        </p>
      ),
    },
    {
      id: "content",
      header: "Linked Content",
      cell: ({ row }) => (
        <div className="flex items-center gap-1.5">
          <Badge variant="secondary">{row.original.paper_count} papers</Badge>
          <Badge variant="outline">{row.original.note_count} notes</Badge>
        </div>
      ),
    },
    {
      id: "actions",
      header: () => <div className="text-right">Actions</div>,
      cell: ({ row }) => (
        <div className="flex items-center justify-end gap-1">
          <Button
            variant="ghost"
            size="icon-sm"
            title="View details"
            onClick={() => setViewing(row.original)}
          >
            <Eye className="h-4 w-4 text-slate-500" />
          </Button>
          <Button
            variant="ghost"
            size="icon-sm"
            title="Edit subject"
            onClick={() => openEdit(row.original)}
          >
            <Pencil className="h-4 w-4 text-slate-500" />
          </Button>
          <Button
            variant="ghost"
            size="icon-sm"
            title="Delete subject"
            onClick={() => setDeleting(row.original)}
          >
            <Trash2 className="h-4 w-4 text-red-500" />
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-5">
      <PageHeader
        title="Subjects"
        description="Manage A/L and O/L subjects displayed across papers and study notes."
        actions={
          <Button onClick={openCreate}>
            <Plus className="h-4 w-4" />
            Add Subject
          </Button>
        }
      />

      {/* Search bar */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          navigateWithParams({ search });
        }}
        className="flex flex-col gap-2 sm:flex-row sm:items-center"
      >
        <div className="relative max-w-md flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by code, English or Sinhala name..."
            className="pl-9"
          />
        </div>
        <Button type="submit" variant="outline" disabled={isPending}>
          Search
        </Button>
        {initialSearch && (
          <Button
            type="button"
            variant="ghost"
            onClick={() => {
              setSearch("");
              navigateWithParams({ search: "" });
            }}
          >
            Clear
          </Button>
        )}
      </form>

      <DataTable
        columns={columns}
        data={initialData.data}
        loading={isPending}
        page={initialData.page}
        totalPages={initialData.totalPages}
        totalItems={initialData.total}
        pageSize={initialData.pageSize}
        onPageChange={(nextPage) => navigateWithParams({ page: nextPage })}
        emptyState={
          <EmptyState
            icon={<BookOpen className="h-5 w-5" />}
            title="No subjects found"
            description="Create your first subject to start organizing past papers, model papers, and notes."
            action={
              <Button size="sm" onClick={openCreate}>
                <Plus className="h-4 w-4" />
                Add Subject
              </Button>
            }
          />
        }
      />

      {/* Create / Edit Modal */}
      <Modal open={formOpen} onOpenChange={setFormOpen}>
        <ModalContent>
          <ModalHeader>
            <ModalTitle>{editing ? "Edit Subject" : "Add New Subject"}</ModalTitle>
            <ModalDescription>
              Provide English and Sinhala details for this curriculum subject.
            </ModalDescription>
          </ModalHeader>

          <form onSubmit={form.handleSubmit(handleSave)} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="code">Subject Code *</Label>
              <Input
                id="code"
                placeholder="e.g. PHY, COM, BIO, ICT"
                {...form.register("code")}
              />
              {form.formState.errors.code && (
                <p className="text-xs text-red-600">
                  {form.formState.errors.code.message}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="name_en">English Subject Name *</Label>
              <Input
                id="name_en"
                placeholder="e.g. Physics"
                {...form.register("name_en")}
              />
              {form.formState.errors.name_en && (
                <p className="text-xs text-red-600">
                  {form.formState.errors.name_en.message}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="name_si">Sinhala Subject Name</Label>
              <Input
                id="name_si"
                placeholder="e.g. භෞතික විද්‍යාව"
                {...form.register("name_si")}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                placeholder="Brief overview of the subject syllabus or grade stream..."
                {...form.register("description")}
              />
            </div>

            <ModalFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setFormOpen(false)}
                disabled={form.formState.isSubmitting}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={form.formState.isSubmitting}>
                {form.formState.isSubmitting && (
                  <Loader2 className="h-4 w-4 animate-spin" />
                )}
                {editing ? "Save Changes" : "Create Subject"}
              </Button>
            </ModalFooter>
          </form>
        </ModalContent>
      </Modal>

      {/* Details View Modal */}
      <Modal open={Boolean(viewing)} onOpenChange={(o) => !o && setViewing(null)}>
        <ModalContent>
          <ModalHeader>
            <ModalTitle>{viewing?.name_en}</ModalTitle>
            <ModalDescription>
              Subject code: {viewing?.code}
            </ModalDescription>
          </ModalHeader>
          {viewing && (
            <div className="space-y-3 text-sm">
              <div className="grid grid-cols-2 gap-3 rounded-lg bg-slate-50 p-3 text-xs">
                <div>
                  <p className="text-slate-500">Sinhala Name</p>
                  <p className="mt-0.5 font-medium text-slate-900">
                    {viewing.name_si || "—"}
                  </p>
                </div>
                <div>
                  <p className="text-slate-500">Created</p>
                  <p className="mt-0.5 font-medium text-slate-900">
                    {formatDate(viewing.created_at)}
                  </p>
                </div>
                <div>
                  <p className="text-slate-500">Linked Papers</p>
                  <p className="mt-0.5 font-semibold text-emerald-700">
                    {viewing.paper_count}
                  </p>
                </div>
                <div>
                  <p className="text-slate-500">Linked Notes</p>
                  <p className="mt-0.5 font-semibold text-emerald-700">
                    {viewing.note_count}
                  </p>
                </div>
              </div>
              <div>
                <p className="text-xs font-medium text-slate-500">Description</p>
                <p className="mt-1 whitespace-pre-wrap text-sm text-slate-700">
                  {viewing.description || "No description provided."}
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

      {/* Delete Confirmation */}
      <ConfirmDialog
        open={Boolean(deleting)}
        onOpenChange={(o) => !o && setDeleting(null)}
        title={`Delete "${deleting?.name_en}"?`}
        description={
          deleting && (deleting.paper_count > 0 || deleting.note_count > 0)
            ? `This subject currently has ${deleting.paper_count} paper(s) and ${deleting.note_count} note(s) attached. Deletion will be blocked until dependent content is removed or reassigned.`
            : "This action permanently removes the subject from Supabase. This cannot be undone."
        }
        confirmLabel="Delete Subject"
        destructive
        loading={deleteLoading}
        onConfirm={handleDelete}
      />
    </div>
  );
}
