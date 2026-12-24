"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import type { ColumnDef } from "@tanstack/react-table";
import {
  Eye,
  FileText,
  Globe,
  GlobeLock,
  Pencil,
  Plus,
  Search,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import type { Note, PaginatedResult, Subject } from "@/types/database.types";
import {
  deleteNoteAction,
  toggleNotePublishAction,
} from "@/app/actions/content-actions";
import { DataTable } from "@/components/tables/data-table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { EmptyState, PageHeader, SelectField } from "@/components/ui/data-display";
import { SafeHtmlPreview } from "@/components/notes/safe-html-preview";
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

export function NotesManager({
  initialData,
  subjects,
  initialFilters,
}: {
  initialData: PaginatedResult<Note>;
  subjects: Pick<Subject, "id" | "code" | "name_en" | "name_si">[];
  initialFilters: { search: string; subjectId: string; status: string };
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [search, setSearch] = React.useState(initialFilters.search);
  const [isPending, startTransition] = React.useTransition();
  const [previewNote, setPreviewNote] = React.useState<Note | null>(null);
  const [deleting, setDeleting] = React.useState<Note | null>(null);
  const [busyId, setBusyId] = React.useState<string | null>(null);

  const navigate = (updates: Record<string, string | undefined>) => {
    const params = new URLSearchParams(searchParams.toString());
    Object.entries(updates).forEach(([k, v]) => {
      if (!v || v === "all") params.delete(k);
      else params.set(k, v);
    });
    if (!("page" in updates)) params.set("page", "1");
    startTransition(() => {
      router.push(`/dashboard/notes?${params.toString()}`);
    });
  };

  const handleToggle = async (note: Note) => {
    setBusyId(note.id);
    const res = await toggleNotePublishAction(note.id, !note.is_published);
    setBusyId(null);
    if (!res.success) {
      toast.error(res.error ?? "Failed to update status.");
      return;
    }
    toast.success(note.is_published ? "Moved to Draft." : "Published note.");
    router.refresh();
  };

  const handleDelete = async () => {
    if (!deleting) return;
    setBusyId(deleting.id);
    const res = await deleteNoteAction(deleting.id);
    setBusyId(null);
    if (!res.success) {
      toast.error(res.error ?? "Failed to delete note.");
      return;
    }
    toast.success(`Deleted "${deleting.title}".`);
    setDeleting(null);
    router.refresh();
  };

  const columns: ColumnDef<Note>[] = [
    {
      accessorKey: "title",
      header: "Note",
      cell: ({ row }) => (
        <div className="min-w-[220px]">
          <Link
            href={`/dashboard/notes/${row.original.id}/edit`}
            className="font-medium text-slate-900 hover:text-primary"
          >
            {row.original.title}
          </Link>
          {row.original.description && (
            <p className="mt-0.5 line-clamp-1 text-xs text-slate-500">
              {row.original.description}
            </p>
          )}
        </div>
      ),
    },
    {
      id: "subject",
      header: "Subject",
      cell: ({ row }) => (
        <Badge variant="outline">
          {row.original.subjects?.code
            ? `${row.original.subjects.code} · ${row.original.subjects.name_en}`
            : "Unassigned"}
        </Badge>
      ),
    },
    {
      id: "status",
      header: "Status",
      cell: ({ row }) => (
        <Badge variant={row.original.is_published ? "success" : "warning"}>
          {row.original.is_published ? "Published" : "Draft"}
        </Badge>
      ),
    },
    {
      accessorKey: "created_at",
      header: "Created",
      cell: ({ row }) => (
        <span className="text-xs text-slate-500">
          {formatDate(row.original.created_at)}
        </span>
      ),
    },
    {
      accessorKey: "updated_at",
      header: "Updated",
      cell: ({ row }) => (
        <span className="text-xs text-slate-500">
          {formatDate(row.original.updated_at || row.original.created_at)}
        </span>
      ),
    },
    {
      id: "actions",
      header: () => <div className="text-right">Actions</div>,
      cell: ({ row }) => {
        const busy = busyId === row.original.id;
        return (
          <div className="flex items-center justify-end gap-1">
            <Button
              variant="ghost"
              size="icon-sm"
              title="Preview note"
              onClick={() => setPreviewNote(row.original)}
            >
              <Eye className="h-4 w-4 text-slate-500" />
            </Button>
            <Button
              variant="ghost"
              size="icon-sm"
              disabled={busy}
              title={row.original.is_published ? "Unpublish" : "Publish"}
              onClick={() => void handleToggle(row.original)}
            >
              {row.original.is_published ? (
                <GlobeLock className="h-4 w-4 text-amber-600" />
              ) : (
                <Globe className="h-4 w-4 text-emerald-600" />
              )}
            </Button>
            <Button asChild variant="ghost" size="icon-sm" title="Edit note">
              <Link href={`/dashboard/notes/${row.original.id}/edit`}>
                <Pencil className="h-4 w-4 text-slate-500" />
              </Link>
            </Button>
            <Button
              variant="ghost"
              size="icon-sm"
              disabled={busy}
              title="Delete note"
              onClick={() => setDeleting(row.original)}
            >
              <Trash2 className="h-4 w-4 text-red-500" />
            </Button>
          </div>
        );
      },
    },
  ];

  return (
    <div className="space-y-5">
      <PageHeader
        title="Educational Notes"
        description="Author, preview, and publish rich formatted study notes for each subject."
        actions={
          <Button asChild>
            <Link href="/dashboard/notes/new">
              <Plus className="h-4 w-4" />
              Create Note
            </Link>
          </Button>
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
            placeholder="Search notes by title or description..."
            className="pl-9"
          />
        </form>
        <SelectField
          value={initialFilters.subjectId || "all"}
          onChange={(e) => navigate({ subjectId: e.target.value })}
          options={[
            { value: "all", label: "All Subjects" },
            ...subjects.map((s) => ({
              value: s.id,
              label: `${s.code} — ${s.name_en}`,
            })),
          ]}
        />
        <SelectField
          value={initialFilters.status || "all"}
          onChange={(e) => navigate({ status: e.target.value })}
          options={[
            { value: "all", label: "All Statuses" },
            { value: "published", label: "Published" },
            { value: "draft", label: "Draft" },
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
            icon={<FileText className="h-5 w-5" />}
            title="No notes found"
            description="Create formatted study notes with headings, tables, code blocks, and images."
            action={
              <Button asChild size="sm">
                <Link href="/dashboard/notes/new">
                  <Plus className="h-4 w-4" />
                  Create Note
                </Link>
              </Button>
            }
          />
        }
      />

      <Modal open={Boolean(previewNote)} onOpenChange={(o) => !o && setPreviewNote(null)}>
        <ModalContent className="max-w-3xl">
          <ModalHeader>
            <ModalTitle>{previewNote?.title}</ModalTitle>
            <ModalDescription>
              {previewNote?.subjects?.name_en ?? "Subject"} ·{" "}
              {previewNote?.is_published ? "Published" : "Draft"}
            </ModalDescription>
          </ModalHeader>
          {previewNote && (
            <div className="rounded-xl border border-slate-200 bg-white p-5">
              <SafeHtmlPreview html={previewNote.content} />
            </div>
          )}
          <ModalFooter>
            <Button variant="outline" onClick={() => setPreviewNote(null)}>
              Close
            </Button>
            {previewNote && (
              <Button asChild>
                <Link href={`/dashboard/notes/${previewNote.id}/edit`}>
                  Edit Note
                </Link>
              </Button>
            )}
          </ModalFooter>
        </ModalContent>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleting)}
        onOpenChange={(o) => !o && setDeleting(null)}
        title={`Delete "${deleting?.title}"?`}
        description="This permanently removes the note from Supabase and the Flutter mobile app."
        confirmLabel="Delete Note"
        destructive
        loading={busyId === deleting?.id}
        onConfirm={handleDelete}
      />
    </div>
  );
}
