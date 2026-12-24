"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft, Eye, Loader2, Save } from "lucide-react";
import { toast } from "sonner";
import { noteSchema, type NoteInput } from "@/lib/validations/schemas";
import { saveNoteAction } from "@/app/actions/content-actions";
import type { Note, Subject } from "@/types/database.types";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input, Label, Textarea } from "@/components/ui/input";
import { PageHeader, SelectField } from "@/components/ui/data-display";
import { Switch } from "@/components/ui/controls";
import {
  RichTextEditor,
  type NoteEditorMode,
} from "@/components/editors/rich-text-editor";
import { hasCustomHtmlStyling } from "@/lib/utils/html-format";
import { SafeHtmlPreview } from "@/components/notes/safe-html-preview";
import {
  Modal,
  ModalContent,
  ModalDescription,
  ModalFooter,
  ModalHeader,
  ModalTitle,
} from "@/components/ui/overlays";

export function NoteForm({
  note,
  subjects,
}: {
  note?: Note;
  subjects: Pick<Subject, "id" | "code" | "name_en" | "name_si">[];
}) {
  const router = useRouter();
  const [previewOpen, setPreviewOpen] = React.useState(false);
  const [editorMode, setEditorMode] = React.useState<NoteEditorMode>(() =>
    hasCustomHtmlStyling(note?.content ?? "") ? "split" : "visual"
  );

  const form = useForm<NoteInput>({
    resolver: zodResolver(noteSchema),
    defaultValues: {
      subject_id: note?.subject_id ?? subjects[0]?.id ?? "",
      title: note?.title ?? "",
      description: note?.description ?? "",
      content: note?.content ?? "<p></p>",
      is_published: note?.is_published ?? false,
    },
  });

  const contentWatch = form.watch("content");
  const titleWatch = form.watch("title");
  const isPublishedWatch = form.watch("is_published");

  React.useEffect(() => {
    const handler = (e: BeforeUnloadEvent) => {
      if (form.formState.isDirty) {
        e.preventDefault();
        e.returnValue = "";
      }
    };
    window.addEventListener("beforeunload", handler);
    return () => window.removeEventListener("beforeunload", handler);
  }, [form.formState.isDirty]);

  const onSubmit = async (values: NoteInput) => {
    const res = await saveNoteAction(values, note?.id);
    if (!res.success) {
      toast.error(res.error ?? "Failed to save note.");
      return;
    }
    toast.success(note ? "Note updated successfully." : "Note created successfully.");
    router.push("/dashboard/notes");
    router.refresh();
  };

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
      <PageHeader
        title={note ? "Edit Note" : "Create New Note"}
        description="Rich HTML content is saved directly to the notes table with owner_id set automatically."
        actions={
          <>
            <Button asChild variant="outline" size="sm">
              <Link href="/dashboard/notes">
                <ArrowLeft className="h-4 w-4" />
                Back to Notes
              </Link>
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setPreviewOpen(true)}
            >
              <Eye className="h-4 w-4" />
              Preview
            </Button>
            <Button type="submit" size="sm" disabled={form.formState.isSubmitting}>
              {form.formState.isSubmitting ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Save className="h-4 w-4" />
              )}
              {note ? "Save Changes" : "Publish / Save Note"}
            </Button>
          </>
        }
      />

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div
          className={
            editorMode === "split"
              ? "space-y-4 lg:col-span-12"
              : "space-y-4 lg:col-span-8"
          }
        >
          <Card>
            <CardContent className="space-y-4 p-5">
              <div className="space-y-1.5">
                <Label htmlFor="note_title">Note Title *</Label>
                <Input
                  id="note_title"
                  placeholder="e.g. Newton's Laws of Motion — Complete Summary"
                  {...form.register("title")}
                />
                {form.formState.errors.title && (
                  <p className="text-xs text-red-600">
                    {form.formState.errors.title.message}
                  </p>
                )}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="note_desc">Short Description</Label>
                <Textarea
                  id="note_desc"
                  rows={2}
                  placeholder="Brief summary displayed in the mobile app notes list..."
                  {...form.register("description")}
                />
              </div>

              <div className="space-y-1.5">
                <Label>Note Content *</Label>
                <RichTextEditor
                  value={contentWatch}
                  mode={editorMode}
                  onModeChange={setEditorMode}
                  onChange={(html) =>
                    form.setValue("content", html, {
                      shouldDirty: true,
                      shouldValidate: true,
                    })
                  }
                />
                {form.formState.errors.content && (
                  <p className="text-xs text-red-600">
                    {form.formState.errors.content.message}
                  </p>
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        <div
          className={
            editorMode === "split"
              ? "space-y-4 lg:col-span-12"
              : "space-y-4 lg:col-span-4"
          }
        >
          <Card>
            <CardContent className="space-y-4 p-5">
              <h3 className="text-sm font-semibold text-slate-900">
                Note Settings
              </h3>

              <div className="space-y-1.5">
                <Label htmlFor="note_subject">Subject *</Label>
                <SelectField
                  id="note_subject"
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

              <div className="flex items-center justify-between rounded-lg border border-border bg-slate-50 p-3.5">
                <div>
                  <p className="text-xs font-medium text-slate-900">
                    Published Status
                  </p>
                  <p className="text-[11px] text-slate-500">
                    Visible to students in the app.
                  </p>
                </div>
                <Switch
                  checked={isPublishedWatch}
                  onCheckedChange={(checked) =>
                    form.setValue("is_published", checked, { shouldDirty: true })
                  }
                />
              </div>

              <div className="rounded-lg bg-emerald-50/60 p-3 text-[11px] leading-relaxed text-emerald-900">
                <strong>Editor Tips:</strong> Use <strong>Visual</strong> mode for
                quick writing, or switch to <strong>HTML / Split</strong> mode to
                craft custom layouts with inline CSS, callout boxes, formula cards,
                and tables (images upload to <code>note-images</code>). Prefer inline{" "}
                <code>style=&quot;...&quot;</code> attributes so notes render cleanly in
                the Flutter mobile app.
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      <Modal open={previewOpen} onOpenChange={setPreviewOpen}>
        <ModalContent className="max-w-3xl">
          <ModalHeader>
            <ModalTitle>{titleWatch || "Untitled Note"}</ModalTitle>
            <ModalDescription>
              Sanitized preview of how this note renders for students.
            </ModalDescription>
          </ModalHeader>
          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <SafeHtmlPreview html={contentWatch} />
          </div>
          <ModalFooter>
            <Button variant="outline" onClick={() => setPreviewOpen(false)}>
              Close Preview
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>
    </form>
  );
}
