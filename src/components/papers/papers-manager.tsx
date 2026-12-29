"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import type { ColumnDef } from "@tanstack/react-table";
import {
  Copy,
  FileQuestion,
  Globe,
  GlobeLock,
  HelpCircle,
  Loader2,
  Pencil,
  Plus,
  ScrollText,
  Search,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import { paperSchema, type PaperInput } from "@/lib/validations/schemas";
import {
  deletePaperAction,
  duplicatePaperAction,
  savePaperAction,
  togglePaperPublishAction,
} from "@/app/actions/content-actions";
import type {
  PaginatedResult,
  QuestionSet,
  SetType,
  Subject,
} from "@/types/database.types";
import {
  EXAM_TYPES,
  GRADE_LEVELS,
  PAPER_MEDIUMS,
  PAPER_MEDIUM_LABELS,
  PAPER_NUMBERS,
  YEARS,
} from "@/lib/utils/constants";
import { DataTable } from "@/components/tables/data-table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/card";
import { Input, Label } from "@/components/ui/input";
import { EmptyState, PageHeader, SelectField } from "@/components/ui/data-display";
import { Switch } from "@/components/ui/controls";
import {
  ConfirmDialog,
  Modal,
  ModalContent,
  ModalDescription,
  ModalFooter,
  ModalHeader,
  ModalTitle,
} from "@/components/ui/overlays";

export function PapersManager({
  setType,
  initialData,
  subjects,
  initialFilters,
}: {
  setType: SetType;
  initialData: PaginatedResult<QuestionSet>;
  subjects: Pick<Subject, "id" | "code" | "name_en" | "name_si">[];
  initialFilters: {
    search: string;
    subjectId: string;
    year: string;
    status: string;
  };
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const basePath =
    setType === "past" ? "/dashboard/past-papers" : "/dashboard/model-papers";
  const label = setType === "past" ? "Past Paper" : "Model Paper";
  const pluralLabel = setType === "past" ? "Past Papers" : "Model Papers";

  const [search, setSearch] = React.useState(initialFilters.search);
  const [isPending, startTransition] = React.useTransition();
  const [formOpen, setFormOpen] = React.useState(false);
  const [editing, setEditing] = React.useState<QuestionSet | null>(null);
  const [deleting, setDeleting] = React.useState<QuestionSet | null>(null);
  const [actionLoadingId, setActionLoadingId] = React.useState<string | null>(null);

  const form = useForm<PaperInput>({
    resolver: zodResolver(paperSchema),
    defaultValues: {
      subject_id: subjects[0]?.id ?? "",
      set_type: setType,
      medium: "en",
      title_en: "",
      title_si: "",
      exam_type: "AL",
      year: setType === "past" ? new Date().getFullYear() - 1 : null,
      paper_number: 1,
      grade_level: 13,
      is_published: false,
    },
  });

  const navigate = (updates: Record<string, string | undefined>) => {
    const params = new URLSearchParams(searchParams.toString());
    Object.entries(updates).forEach(([key, val]) => {
      if (!val || val === "all") params.delete(key);
      else params.set(key, val);
    });
    if (!("page" in updates)) {
      params.set("page", "1");
    }
    startTransition(() => {
      router.push(`${basePath}?${params.toString()}`);
    });
  };

  const openCreate = () => {
    setEditing(null);
    form.reset({
      subject_id: subjects[0]?.id ?? "",
      set_type: setType,
      medium: "en",
      title_en: "",
      title_si: "",
      exam_type: "AL",
      year: setType === "past" ? new Date().getFullYear() - 1 : null,
      paper_number: 1,
      grade_level: 13,
      is_published: false,
    });
    setFormOpen(true);
  };

  const openEdit = (paper: QuestionSet) => {
    setEditing(paper);
    form.reset({
      subject_id: paper.subject_id,
      set_type: paper.set_type,
      medium: paper.medium ?? "en",
      title_en: paper.title_en,
      title_si: paper.title_si ?? "",
      exam_type: paper.exam_type,
      year: paper.year,
      paper_number: paper.paper_number ?? 1,
      grade_level: paper.grade_level ?? 13,
      is_published: paper.is_published,
    });
    setFormOpen(true);
  };

  const onSave = async (values: PaperInput) => {
    const res = await savePaperAction(values, editing?.id);
    if (!res.success) {
      toast.error(res.error ?? `Failed to save ${label.toLowerCase()}.`);
      return;
    }
    toast.success(editing ? `${label} updated.` : `${label} created.`);
    setFormOpen(false);
    router.refresh();
  };

  const handleTogglePublish = async (paper: QuestionSet) => {
    setActionLoadingId(paper.id);
    const res = await togglePaperPublishAction(paper.id, !paper.is_published);
    setActionLoadingId(null);
    if (!res.success) {
      toast.error(res.error ?? "Failed to update status.");
      return;
    }
    toast.success(
      paper.is_published ? "Moved to Draft." : "Published to Ceylon Scholar app."
    );
    router.refresh();
  };

  const handleDuplicate = async (paper: QuestionSet) => {
    setActionLoadingId(paper.id);
    const res = await duplicatePaperAction(paper.id);
    setActionLoadingId(null);
    if (!res.success) {
      toast.error(res.error ?? "Failed to duplicate paper.");
      return;
    }
    toast.success("Paper and its questions duplicated as a draft.");
    router.refresh();
  };

  const handleDelete = async () => {
    if (!deleting) return;
    setActionLoadingId(deleting.id);
    const res = await deletePaperAction(deleting.id);
    setActionLoadingId(null);
    if (!res.success) {
      toast.error(res.error ?? "Failed to delete paper.");
      return;
    }
    toast.success(`Deleted "${deleting.title_en}".`);
    setDeleting(null);
    router.refresh();
  };

  const columns: ColumnDef<QuestionSet>[] = [
    {
      accessorKey: "title_en",
      header: "Paper Title",
      cell: ({ row }) => (
        <div className="min-w-[200px]">
          <p className="font-medium text-slate-900">{row.original.title_en}</p>
          {row.original.title_si && (
            <p className="text-xs text-slate-500">{row.original.title_si}</p>
          )}
          <div className="mt-1 flex flex-wrap items-center gap-1.5 text-[11px] text-slate-500">
            <Badge variant="outline" className="px-1.5 py-0 text-[10px]">
              {PAPER_MEDIUM_LABELS[row.original.medium ?? "en"]}
            </Badge>
            <span>{row.original.exam_type}</span>
            {row.original.paper_number !== null && (
              <>
                <span>•</span>
                <span>
                  {row.original.paper_number === 1
                    ? "MCQ Paper"
                    : `Paper ${row.original.paper_number}`}
                </span>
              </>
            )}
            {row.original.grade_level !== null && (
              <>
                <span>•</span>
                <span>
                  {row.original.grade_level === 12 ||
                  row.original.grade_level === 13
                    ? "A/L"
                    : `Grade ${row.original.grade_level}`}
                </span>
              </>
            )}
          </div>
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
      accessorKey: "year",
      header: "Year",
      cell: ({ row }) => (
        <span className="font-medium text-slate-800">
          {row.original.year ?? "—"}
        </span>
      ),
    },
    {
      id: "questions",
      header: "Questions",
      cell: ({ row }) => (
        <Link
          href={`/dashboard/questions?paperId=${row.original.id}`}
          className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-800 transition-colors hover:bg-emerald-100"
        >
          <HelpCircle className="h-3.5 w-3.5" />
          {row.original.question_count ?? 0} questions
        </Link>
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
      id: "actions",
      header: () => <div className="text-right">Actions</div>,
      cell: ({ row }) => {
        const busy = actionLoadingId === row.original.id;
        return (
          <div className="flex items-center justify-end gap-1">
            <Button
              variant="ghost"
              size="icon-sm"
              disabled={busy}
              title={row.original.is_published ? "Unpublish" : "Publish"}
              onClick={() => void handleTogglePublish(row.original)}
            >
              {row.original.is_published ? (
                <GlobeLock className="h-4 w-4 text-amber-600" />
              ) : (
                <Globe className="h-4 w-4 text-emerald-600" />
              )}
            </Button>
            <Button
              variant="ghost"
              size="icon-sm"
              disabled={busy}
              title="Duplicate paper"
              onClick={() => void handleDuplicate(row.original)}
            >
              <Copy className="h-4 w-4 text-slate-500" />
            </Button>
            <Button
              variant="ghost"
              size="icon-sm"
              disabled={busy}
              title="Edit paper"
              onClick={() => openEdit(row.original)}
            >
              <Pencil className="h-4 w-4 text-slate-500" />
            </Button>
            <Button
              variant="ghost"
              size="icon-sm"
              disabled={busy}
              title="Delete paper"
              onClick={() => setDeleting(row.original)}
            >
              <Trash2 className="h-4 w-4 text-red-500" />
            </Button>
          </div>
        );
      },
    },
  ];

  const isPublishedWatch = form.watch("is_published");

  return (
    <div className="space-y-5">
      <PageHeader
        title={pluralLabel}
        description={
          setType === "past"
            ? "Manage official G.C.E. past examination papers (set_type: past)."
            : "Manage custom model and practice question papers (set_type: model)."
        }
        actions={
          <Button onClick={openCreate} disabled={subjects.length === 0}>
            <Plus className="h-4 w-4" />
            New {label}
          </Button>
        }
      />

      {subjects.length === 0 && (
        <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-800">
          Add at least one subject before creating papers.{" "}
          <Link href="/dashboard/subjects" className="font-semibold underline">
            Go to Subjects
          </Link>
        </div>
      )}

      {/* Search & Filters */}
      <div className="grid grid-cols-1 gap-3 rounded-xl border border-border bg-white p-4 sm:grid-cols-2 lg:grid-cols-5">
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
            placeholder={`Search ${pluralLabel.toLowerCase()} by title...`}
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
          value={initialFilters.year || "all"}
          onChange={(e) => navigate({ year: e.target.value })}
          options={[
            { value: "all", label: "All Years" },
            ...YEARS.map((y) => ({ value: String(y), label: String(y) })),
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
        onPageChange={(nextPage) => navigate({ page: String(nextPage) })}
        emptyState={
          <EmptyState
            icon={
              setType === "past" ? (
                <ScrollText className="h-5 w-5" />
              ) : (
                <FileQuestion className="h-5 w-5" />
              )
            }
            title={`No ${pluralLabel.toLowerCase()} found`}
            description={`Create a new ${label.toLowerCase()} to begin adding MCQ, Short Answer, and Essay questions.`}
            action={
              subjects.length > 0 ? (
                <Button size="sm" onClick={openCreate}>
                  <Plus className="h-4 w-4" />
                  Create {label}
                </Button>
              ) : undefined
            }
          />
        }
      />

      {/* Create / Edit Modal */}
      <Modal open={formOpen} onOpenChange={setFormOpen}>
        <ModalContent className="max-w-xl">
          <ModalHeader>
            <ModalTitle>{editing ? `Edit ${label}` : `Create ${label}`}</ModalTitle>
            <ModalDescription>
              Saved directly into <code className="text-xs">question_sets</code> with{" "}
              <code className="text-xs">set_type = &quot;{setType}&quot;</code>.
            </ModalDescription>
          </ModalHeader>

          <form onSubmit={form.handleSubmit(onSave)} className="space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="subject_id">Subject *</Label>
                <SelectField
                  id="subject_id"
                  {...form.register("subject_id")}
                  options={subjects.map((s) => ({
                    value: s.id,
                    label: `${s.code} — ${s.name_en}`,
                  }))}
                />
                {form.formState.errors.subject_id && (
                  <p className="text-xs text-red-600">
                    {form.formState.errors.subject_id.message}
                  </p>
                )}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="medium">Medium *</Label>
                <SelectField
                  id="medium"
                  {...form.register("medium")}
                  options={PAPER_MEDIUMS.map((m) => ({
                    value: m.value,
                    label: m.label,
                  }))}
                />
              </div>

              <div className="space-y-1.5 sm:col-span-2">
                <Label htmlFor="title_en">
                  English Title {form.watch("medium") === "en" ? "*" : "(Optional)"}
                </Label>
                <Input
                  id="title_en"
                  placeholder={
                    setType === "past"
                      ? "e.g. 2023 A/L Physics Paper I"
                      : "e.g. Mechanics Intensive Model Paper 01"
                  }
                  {...form.register("title_en")}
                />
                {form.formState.errors.title_en && (
                  <p className="text-xs text-red-600">
                    {form.formState.errors.title_en.message}
                  </p>
                )}
              </div>

              <div className="space-y-1.5 sm:col-span-2">
                <Label htmlFor="title_si">
                  Sinhala Title {form.watch("medium") === "si" ? "*" : "(Optional)"}
                </Label>
                <Input
                  id="title_si"
                  placeholder="e.g. 2023 උ/පෙළ භෞතික විද්‍යාව I පත්‍රය"
                  {...form.register("title_si")}
                />
                {form.formState.errors.title_si && (
                  <p className="text-xs text-red-600">
                    {form.formState.errors.title_si.message}
                  </p>
                )}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="exam_type">Exam Type *</Label>
                <SelectField
                  id="exam_type"
                  {...form.register("exam_type")}
                  options={EXAM_TYPES.map((t) => ({
                    value: t.value,
                    label: t.label,
                  }))}
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="year">
                  Examination Year {setType === "past" ? "*" : "(Optional)"}
                </Label>
                <SelectField
                  id="year"
                  {...form.register("year", {
                    setValueAs: (v) => (v === "" || v == null ? null : Number(v)),
                  })}
                  placeholder="Select year"
                  options={YEARS.map((y) => ({
                    value: String(y),
                    label: String(y),
                  }))}
                />
                {form.formState.errors.year && (
                  <p className="text-xs text-red-600">
                    {form.formState.errors.year.message}
                  </p>
                )}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="paper_number">Paper Number</Label>
                <SelectField
                  id="paper_number"
                  {...form.register("paper_number", {
                    setValueAs: (v) => (v === "" || v == null ? null : Number(v)),
                  })}
                  options={PAPER_NUMBERS.map((p) => ({
                    value: String(p.value),
                    label: p.label,
                  }))}
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="grade_level">Grade Level</Label>
                <SelectField
                  id="grade_level"
                  {...form.register("grade_level", {
                    setValueAs: (v) => (v === "" || v == null ? null : Number(v)),
                  })}
                  options={GRADE_LEVELS.map((g) => ({
                    value: String(g.value),
                    label: g.label,
                  }))}
                />
              </div>
            </div>

            <div className="flex items-center justify-between rounded-lg border border-border bg-slate-50 px-3.5 py-3">
              <div>
                <p className="text-xs font-medium text-slate-900">
                  Publish Immediately
                </p>
                <p className="text-[11px] text-slate-500">
                  Published papers are visible in the Flutter mobile app.
                </p>
              </div>
              <Switch
                checked={isPublishedWatch}
                onCheckedChange={(checked) => form.setValue("is_published", checked)}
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
                {editing ? "Save Changes" : `Create ${label}`}
              </Button>
            </ModalFooter>
          </form>
        </ModalContent>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleting)}
        onOpenChange={(o) => !o && setDeleting(null)}
        title={`Delete "${deleting?.title_en}"?`}
        description={`This will permanently remove this paper along with all ${deleting?.question_count ?? 0} associated question(s), options, and answers from Supabase.`}
        confirmLabel="Delete Paper"
        destructive
        loading={actionLoadingId === deleting?.id}
        onConfirm={handleDelete}
      />
    </div>
  );
}
