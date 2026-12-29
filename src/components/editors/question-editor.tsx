"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import {
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Copy,
  Eye,
  FileJson,
  HelpCircle,
  Loader2,
  PenLine,
  Plus,
  Save,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import type {
  OptionKey,
  PaperMedium,
  QuestionSet,
  QuestionType,
  Subject,
} from "@/types/database.types";
import type { QuestionFull } from "@/services/question-service";
import {
  deleteQuestionAction,
  duplicateQuestionAction,
  reorderQuestionsAction,
  saveQuestionAction,
} from "@/app/actions/content-actions";
import {
  OPTION_KEYS,
  PAPER_MEDIUM_LABELS,
  QUESTION_TYPE_LABELS,
} from "@/lib/utils/constants";
import { getPublicStorageUrl } from "@/lib/utils/cn";
import { Button } from "@/components/ui/button";
import { Badge, Card, CardContent } from "@/components/ui/card";
import { Input, Label, Textarea } from "@/components/ui/input";
import { EmptyState, PageHeader, SelectField } from "@/components/ui/data-display";
import { ImageUpload } from "@/components/forms/image-upload";
import { QuestionJsonImporter } from "@/components/editors/question-json-importer";
import {
  ConfirmDialog,
  Modal,
  ModalContent,
  ModalDescription,
  ModalFooter,
  ModalHeader,
  ModalTitle,
} from "@/components/ui/overlays";

interface OptionDraft {
  option_key: OptionKey;
  option_en: string;
  option_si: string;
  is_correct: boolean;
}

interface QuestionDraft {
  id?: string;
  question_set_id: string;
  question_number: number;
  question_en: string;
  question_si: string;
  question_type: QuestionType;
  marks: number;
  image_path: string | null;
  options: OptionDraft[];
  accepted_answer_en: string;
  accepted_answer_si: string;
  explanation_en: string;
  explanation_si: string;
}

function emptyOptions(): OptionDraft[] {
  return OPTION_KEYS.map((key, idx) => ({
    option_key: key,
    option_en: "",
    option_si: "",
    is_correct: idx === 0,
  }));
}

function toDraft(q: QuestionFull): QuestionDraft {
  const existingByKey = new Map(q.options.map((o) => [o.option_key, o]));
  const correctKey = q.answer?.correct_option_key ?? null;
  const options: OptionDraft[] = OPTION_KEYS.map((key) => {
    const found = existingByKey.get(key);
    return {
      option_key: key,
      option_en: found?.option_en ?? "",
      option_si: found?.option_si ?? "",
      is_correct: correctKey === key,
    };
  });
  if (q.question_type === "mcq" && !options.some((o) => o.is_correct)) {
    options[0].is_correct = true;
  }

  return {
    id: q.id,
    question_set_id: q.question_set_id,
    question_number: q.question_number,
    question_en: q.question_en,
    question_si: q.question_si ?? "",
    question_type: q.question_type,
    marks: q.marks,
    image_path: q.image_path ?? null,
    options,
    accepted_answer_en: q.answer?.accepted_answer_en ?? "",
    accepted_answer_si: q.answer?.accepted_answer_si ?? "",
    explanation_en: q.answer?.explanation_en ?? "",
    explanation_si: q.answer?.explanation_si ?? "",
  };
}

function createBlankDraft(paperId: string, list: QuestionFull[]): QuestionDraft {
  const nextNum =
    list.length > 0 ? Math.max(...list.map((q) => q.question_number)) + 1 : 1;

  return {
    question_set_id: paperId,
    question_number: nextNum,
    question_en: "",
    question_si: "",
    question_type: "mcq",
    marks: 1,
    image_path: null,
    options: emptyOptions(),
    accepted_answer_en: "",
    accepted_answer_si: "",
    explanation_en: "",
    explanation_si: "",
  };
}

export function QuestionWorkspace({
  papers,
  subjects,
  selectedPaperId,
  initialQuestions,
}: {
  papers: Pick<
    QuestionSet,
    "id" | "title_en" | "title_si" | "set_type" | "medium" | "year" | "subject_id"
  >[];
  subjects: Pick<Subject, "id" | "code" | "name_en">[];
  selectedPaperId: string;
  initialQuestions: QuestionFull[];
}) {
  const router = useRouter();
  const [questions, setQuestions] = React.useState<QuestionFull[]>(initialQuestions);
  const [activeIndex, setActiveIndex] = React.useState<number>(
    initialQuestions.length > 0 ? 0 : -1
  );
  const [draft, setDraft] = React.useState<QuestionDraft | null>(() => {
    if (!selectedPaperId) return null;
    if (initialQuestions.length > 0) return toDraft(initialQuestions[0]);
    return createBlankDraft(selectedPaperId, []);
  });
  const [isDirty, setIsDirty] = React.useState(false);
  const [entryMode, setEntryMode] = React.useState<"manual" | "json">("manual");
  const [saving, setSaving] = React.useState(false);
  const [reordering, setReordering] = React.useState(false);
  const [previewOpen, setPreviewOpen] = React.useState(false);
  const [deleteTarget, setDeleteTarget] = React.useState<QuestionFull | null>(null);
  const [deleting, setDeleting] = React.useState(false);

  const subjectMap = React.useMemo(
    () => new Map(subjects.map((s) => [s.id, s])),
    [subjects]
  );

  // Warn on tab close when unsaved
  React.useEffect(() => {
    const handler = (e: BeforeUnloadEvent) => {
      if (isDirty) {
        e.preventDefault();
        e.returnValue = "";
      }
    };
    window.addEventListener("beforeunload", handler);
    return () => window.removeEventListener("beforeunload", handler);
  }, [isDirty]);

  const updateDraft = (patch: Partial<QuestionDraft>) => {
    setDraft((prev) => (prev ? { ...prev, ...patch } : prev));
    setIsDirty(true);
  };

  const updateOption = (key: OptionKey, patch: Partial<OptionDraft>) => {
    setDraft((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        options: prev.options.map((opt) =>
          opt.option_key === key ? { ...opt, ...patch } : opt
        ),
      };
    });
    setIsDirty(true);
  };

  const selectCorrectOption = (key: OptionKey) => {
    setDraft((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        options: prev.options.map((opt) => ({
          ...opt,
          is_correct: opt.option_key === key,
        })),
      };
    });
    setIsDirty(true);
  };

  const confirmDiscardIfDirty = () => {
    if (!isDirty) return true;
    return window.confirm(
      "You have unsaved changes to the current question. Discard them?"
    );
  };

  const selectQuestion = (idx: number) => {
    if (idx === activeIndex && draft?.id && entryMode === "manual") return;
    if (!confirmDiscardIfDirty()) return;
    setEntryMode("manual");
    setActiveIndex(idx);
    setDraft(toDraft(questions[idx]));
    setIsDirty(false);
  };

  const startNewQuestion = () => {
    if (!selectedPaperId) return;
    if (!confirmDiscardIfDirty()) return;
    setEntryMode("manual");
    setActiveIndex(-1);
    setDraft(createBlankDraft(selectedPaperId, questions));
    setIsDirty(false);
  };

  const switchMode = (mode: "manual" | "json") => {
    if (mode === entryMode) return;
    if (mode === "json" && !confirmDiscardIfDirty()) return;
    if (mode === "json") setIsDirty(false);
    setEntryMode(mode);
  };

  const handleBulkImported = (created: QuestionFull[]) => {
    if (created.length === 0) return;
    setQuestions((prev) => {
      const next = [...prev, ...created].sort(
        (a, b) => a.question_number - b.question_number
      );
      const firstNewIdx = next.findIndex((q) => q.id === created[0].id);
      setActiveIndex(firstNewIdx >= 0 ? firstNewIdx : 0);
      return next;
    });
    setDraft(toDraft(created[0]));
    setIsDirty(false);
    setEntryMode("manual");
    router.refresh();
  };

  const handleSave = async () => {
    if (!draft) return;
    setSaving(true);
    const res = await saveQuestionAction({
      ...draft,
      options: draft.question_type === "mcq" ? draft.options : undefined,
    });
    setSaving(false);

    if (!res.success || !res.data) {
      toast.error(res.error ?? "Failed to save question.");
      return;
    }

    const saved = res.data;
    setQuestions((prev) => {
      const idx = prev.findIndex((q) => q.id === saved.id);
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = saved;
        setActiveIndex(idx);
        return next;
      }
      const next = [...prev, saved].sort(
        (a, b) => a.question_number - b.question_number
      );
      setActiveIndex(next.findIndex((q) => q.id === saved.id));
      return next;
    });
    setDraft(toDraft(saved));
    setIsDirty(false);
    toast.success(`Question #${saved.question_number} saved.`);
    router.refresh();
  };

  const handleDuplicate = async (q: QuestionFull) => {
    const res = await duplicateQuestionAction(q.id);
    if (!res.success || !res.data) {
      toast.error(res.error ?? "Could not duplicate question.");
      return;
    }
    const copy = res.data;
    setQuestions((prev) => {
      const next = [...prev, copy];
      setActiveIndex(next.length - 1);
      return next;
    });
    setDraft(toDraft(copy));
    setIsDirty(false);
    toast.success(`Duplicated as Q${copy.question_number}.`);
    router.refresh();
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    const res = await deleteQuestionAction(deleteTarget.id);
    setDeleting(false);

    if (!res.success) {
      toast.error(res.error ?? "Failed to delete question.");
      return;
    }

    setQuestions((prev) => {
      const next = prev.filter((q) => q.id !== deleteTarget.id);
      if (next.length > 0) {
        setActiveIndex(0);
        setDraft(toDraft(next[0]));
      } else if (selectedPaperId) {
        setActiveIndex(-1);
        setDraft(createBlankDraft(selectedPaperId, []));
      }
      return next;
    });
    setDeleteTarget(null);
    setIsDirty(false);
    toast.success("Question deleted.");
    router.refresh();
  };

  const moveQuestion = async (idx: number, direction: -1 | 1) => {
    const targetIdx = idx + direction;
    if (targetIdx < 0 || targetIdx >= questions.length || !selectedPaperId) return;

    const reordered = [...questions];
    const [moved] = reordered.splice(idx, 1);
    reordered.splice(targetIdx, 0, moved);

    const updated = reordered.map((q, i) => ({
      ...q,
      order_index: i,
      question_number: i + 1,
    }));

    setQuestions(updated);
    if (activeIndex === idx) setActiveIndex(targetIdx);
    else if (activeIndex === targetIdx) setActiveIndex(idx);

    setReordering(true);
    const res = await reorderQuestionsAction(
      selectedPaperId,
      updated.map((q) => q.id)
    );
    setReordering(false);

    if (!res.success) {
      toast.error(res.error ?? "Failed to save new order.");
      router.refresh();
      return;
    }
    toast.success("Question order updated.");
  };

  const selectedPaper = papers.find((p) => p.id === selectedPaperId);
  const medium: PaperMedium = selectedPaper?.medium === "si" ? "si" : "en";
  const previewImageUrl = getPublicStorageUrl("question-images", draft?.image_path);

  return (
    <div className="space-y-5">
      <PageHeader
        title="Question Editor"
        description="Add, reorder, preview, and manage bilingual MCQ, Short Answer, and Essay questions."
        actions={
          selectedPaperId ? (
            <div className="flex flex-wrap items-center gap-2">
              <Button variant="outline" onClick={() => switchMode("json")}>
                <FileJson className="h-4 w-4" />
                JSON Bulk Submit
              </Button>
              <Button onClick={startNewQuestion}>
                <Plus className="h-4 w-4" />
                Add Question
              </Button>
            </div>
          ) : undefined
        }
      />

      {/* Paper Selector */}
      <Card>
        <CardContent className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="w-full max-w-xl space-y-1">
            <Label htmlFor="paper-selector">Select Paper</Label>
            <SelectField
              id="paper-selector"
              value={selectedPaperId}
              placeholder="Choose a past paper or model paper..."
              onChange={(e) => {
                if (!confirmDiscardIfDirty()) return;
                const val = e.target.value;
                router.push(
                  val
                    ? `/dashboard/questions?paperId=${val}`
                    : "/dashboard/questions"
                );
              }}
              options={papers.map((p) => {
                const subj = subjectMap.get(p.subject_id);
                const title = p.medium === "si" ? p.title_si || p.title_en : p.title_en;
                return {
                  value: p.id,
                  label: `[${p.set_type === "past" ? "Past" : "Model"}${p.year ? ` ${p.year}` : ""} · ${PAPER_MEDIUM_LABELS[p.medium ?? "en"]}] ${subj ? `${subj.code} · ` : ""}${title}`,
                };
              })}
            />
          </div>

          {selectedPaper && (
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
              <Badge variant={selectedPaper.set_type === "past" ? "default" : "info"}>
                {selectedPaper.set_type === "past" ? "Past Paper" : "Model Paper"}
              </Badge>
              <Badge variant="secondary">
                {PAPER_MEDIUM_LABELS[medium]} Medium
              </Badge>
              <Badge variant="outline">{questions.length} questions</Badge>
              {isDirty && <Badge variant="warning">Unsaved changes</Badge>}
            </div>
          )}
        </CardContent>
      </Card>

      {!selectedPaperId ? (
        <EmptyState
          icon={<HelpCircle className="h-5 w-5" />}
          title="Select a paper to begin editing"
          description="Pick any Past Paper or Model Paper from the selector above to add or edit its MCQ, Short Answer, and Essay questions."
        />
      ) : (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          {/* Left Panel: Question List */}
          <Card className="flex max-h-[calc(100vh-220px)] flex-col lg:col-span-4">
            <div className="flex items-center justify-between border-b border-border px-4 py-3">
              <h2 className="text-sm font-semibold text-slate-900">
                Questions ({questions.length})
              </h2>
              <Button size="sm" variant="outline" onClick={startNewQuestion}>
                <Plus className="h-3.5 w-3.5" />
                New
              </Button>
            </div>

            <div className="flex-1 divide-y divide-slate-100 overflow-y-auto p-2">
              {questions.length === 0 ? (
                <div className="p-6 text-center text-xs text-slate-500">
                  No questions yet. Use the editor on the right to create Q1.
                </div>
              ) : (
                questions.map((q, idx) => {
                  const active = idx === activeIndex;
                  return (
                    <div
                      key={q.id}
                      onClick={() => selectQuestion(idx)}
                      className={`group flex cursor-pointer items-start gap-2 rounded-lg p-2.5 transition-colors ${
                        active
                          ? "bg-emerald-50 ring-1 ring-emerald-200"
                          : "hover:bg-slate-50"
                      }`}
                    >
                      <span
                        className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-xs font-semibold ${
                          active
                            ? "bg-primary text-white"
                            : "bg-slate-100 text-slate-700"
                        }`}
                      >
                        {q.question_number}
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="line-clamp-2 text-xs font-medium text-slate-800">
                          {medium === "si"
                            ? q.question_si || q.question_en
                            : q.question_en || q.question_si}
                        </p>
                        <div className="mt-1.5 flex items-center gap-1.5">
                          <Badge variant="secondary" className="px-1.5 py-0 text-[10px]">
                            {QUESTION_TYPE_LABELS[q.question_type]}
                          </Badge>
                          <span className="text-[10px] text-slate-400">
                            {q.marks} {q.marks === 1 ? "mark" : "marks"}
                          </span>
                        </div>
                      </div>
                      <div
                        className="flex shrink-0 flex-col gap-0.5 opacity-70 group-hover:opacity-100"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <button
                          type="button"
                          disabled={idx === 0 || reordering}
                          title="Move up"
                          onClick={() => void moveQuestion(idx, -1)}
                          className="rounded p-0.5 text-slate-400 hover:bg-white hover:text-slate-800 disabled:opacity-30"
                        >
                          <ArrowUp className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          disabled={idx === questions.length - 1 || reordering}
                          title="Move down"
                          onClick={() => void moveQuestion(idx, 1)}
                          className="rounded p-0.5 text-slate-400 hover:bg-white hover:text-slate-800 disabled:opacity-30"
                        >
                          <ArrowDown className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </Card>

          {/* Right Panel: Question Editor / JSON Bulk Import */}
          <Card className="lg:col-span-8">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border bg-slate-50/60 px-5 py-3">
              <span className="text-xs font-medium text-slate-500">
                Add / Submit Method
              </span>
              <div className="inline-flex rounded-lg border border-slate-200 bg-white p-0.5 shadow-xs">
                <button
                  type="button"
                  onClick={() => switchMode("manual")}
                  className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                    entryMode === "manual"
                      ? "bg-primary text-white shadow-xs"
                      : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                  }`}
                >
                  <PenLine className="h-3.5 w-3.5" />
                  Manual Method
                </button>
                <button
                  type="button"
                  onClick={() => switchMode("json")}
                  className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                    entryMode === "json"
                      ? "bg-primary text-white shadow-xs"
                      : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                  }`}
                >
                  <FileJson className="h-3.5 w-3.5" />
                  JSON Type Submit
                </button>
              </div>
            </div>

            {entryMode === "json" ? (
              <QuestionJsonImporter
                paperId={selectedPaperId}
                medium={medium}
                existingQuestions={questions}
                onImported={handleBulkImported}
              />
            ) : draft ? (
              <CardContent className="space-y-5 p-5">
                {/* Editor Toolbar */}
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-4">
                  <div className="flex items-center gap-2">
                    <h2 className="text-base font-semibold text-slate-900">
                      {draft.id
                        ? `Editing Question #${draft.question_number}`
                        : `New Question #${draft.question_number}`}
                    </h2>
                    {isDirty && (
                      <span className="h-2 w-2 rounded-full bg-amber-500" title="Unsaved changes" />
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5">
                    {questions.length > 0 && (
                      <>
                        <Button
                          variant="outline"
                          size="icon-sm"
                          disabled={activeIndex <= 0}
                          title="Previous question"
                          onClick={() => selectQuestion(activeIndex - 1)}
                        >
                          <ChevronLeft className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="outline"
                          size="icon-sm"
                          disabled={activeIndex < 0 || activeIndex >= questions.length - 1}
                          title="Next question"
                          onClick={() => selectQuestion(activeIndex + 1)}
                        >
                          <ChevronRight className="h-4 w-4" />
                        </Button>
                      </>
                    )}
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setPreviewOpen(true)}
                    >
                      <Eye className="h-3.5 w-3.5" />
                      Preview
                    </Button>
                    {draft.id && activeIndex >= 0 && (
                      <>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => void handleDuplicate(questions[activeIndex])}
                        >
                          <Copy className="h-3.5 w-3.5" />
                          Duplicate
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          className="text-red-600 hover:bg-red-50 hover:text-red-700"
                          onClick={() => setDeleteTarget(questions[activeIndex])}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      </>
                    )}
                    <Button size="sm" disabled={saving} onClick={() => void handleSave()}>
                      {saving ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <Save className="h-3.5 w-3.5" />
                      )}
                      Save Changes
                    </Button>
                  </div>
                </div>

                {/* Metadata */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                  <div className="space-y-1.5">
                    <Label htmlFor="q_num">Question Number</Label>
                    <Input
                      id="q_num"
                      type="number"
                      min={1}
                      value={draft.question_number}
                      onChange={(e) =>
                        updateDraft({ question_number: Number(e.target.value) || 1 })
                      }
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="q_type">Question Type</Label>
                    <SelectField
                      id="q_type"
                      value={draft.question_type}
                      onChange={(e) =>
                        updateDraft({
                          question_type: e.target.value as QuestionType,
                          options:
                            e.target.value === "mcq" && draft.options.length === 0
                              ? emptyOptions()
                              : draft.options,
                        })
                      }
                      options={[
                        { value: "mcq", label: "Multiple Choice (MCQ)" },
                        { value: "short_answer", label: "Short Answer" },
                        { value: "essay", label: "Essay" },
                      ]}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="q_marks">Marks</Label>
                    <Input
                      id="q_marks"
                      type="number"
                      min={0}
                      step="0.5"
                      value={draft.marks}
                      onChange={(e) =>
                        updateDraft({ marks: Number(e.target.value) || 0 })
                      }
                    />
                  </div>
                </div>

                {/* Question Prompt (Medium-filtered) */}
                <div className="space-y-4">
                  {medium === "en" ? (
                    <div className="space-y-1.5">
                      <Label htmlFor="q_en">Question Text (English) *</Label>
                      <Textarea
                        id="q_en"
                        rows={3}
                        placeholder="Enter the question in English..."
                        value={draft.question_en}
                        onChange={(e) =>
                          updateDraft({ question_en: e.target.value })
                        }
                      />
                    </div>
                  ) : (
                    <div className="space-y-1.5">
                      <Label htmlFor="q_si">Question Text (Sinhala) *</Label>
                      <Textarea
                        id="q_si"
                        rows={3}
                        placeholder="ප්‍රශ්නය සිංහලෙන් ඇතුළත් කරන්න..."
                        value={draft.question_si}
                        onChange={(e) =>
                          updateDraft({ question_si: e.target.value })
                        }
                      />
                    </div>
                  )}
                </div>

                {/* Optional Image Upload */}
                <ImageUpload
                  bucket="question-images"
                  label="Optional Question Diagram / Image"
                  value={draft.image_path}
                  onChange={(path) => updateDraft({ image_path: path })}
                />

                {/* MCQ Option Editor */}
                {draft.question_type === "mcq" && (
                  <div className="space-y-3 rounded-xl border border-emerald-200/80 bg-emerald-50/30 p-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="text-sm font-semibold text-slate-900">
                          MCQ Answer Options (A – E)
                        </h3>
                        <p className="text-xs text-slate-500">
                          Select exactly one correct answer option.
                        </p>
                      </div>
                    </div>

                    <div className="space-y-3">
                      {draft.options.map((opt) => (
                        <div
                          key={opt.option_key}
                          className={`rounded-lg border p-3 transition-colors ${
                            opt.is_correct
                              ? "border-emerald-500 bg-emerald-50/80"
                              : "border-slate-200 bg-white"
                          }`}
                        >
                          <div className="mb-2 flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <span
                                className={`flex h-6 w-6 items-center justify-center rounded-full text-xs font-bold ${
                                  opt.is_correct
                                    ? "bg-primary text-white"
                                    : "bg-slate-100 text-slate-700"
                                }`}
                              >
                                {opt.option_key}
                              </span>
                              {opt.is_correct && (
                                <Badge variant="success">
                                  <CheckCircle2 className="h-3 w-3" />
                                  Correct Option
                                </Badge>
                              )}
                            </div>

                            <label className="flex cursor-pointer items-center gap-1.5 text-xs font-medium text-slate-700">
                              <input
                                type="radio"
                                name="correct_mcq_option"
                                checked={opt.is_correct}
                                onChange={() => selectCorrectOption(opt.option_key)}
                                className="h-4 w-4 accent-green-700"
                              />
                              Mark as correct
                            </label>
                          </div>

                          <div className="grid grid-cols-1 gap-2">
                            {medium === "en" ? (
                              <Input
                                placeholder={`Option ${opt.option_key} (English)`}
                                value={opt.option_en}
                                onChange={(e) =>
                                  updateOption(opt.option_key, {
                                    option_en: e.target.value,
                                  })
                                }
                              />
                            ) : (
                              <Input
                                placeholder={`විකල්පය ${opt.option_key} (සිංහල)`}
                                value={opt.option_si}
                                onChange={(e) =>
                                  updateOption(opt.option_key, {
                                    option_si: e.target.value,
                                  })
                                }
                              />
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Accepted Answer for Short Answer & Essay */}
                {draft.question_type !== "mcq" && (
                  <div className="space-y-4 rounded-xl border border-slate-200 bg-slate-50/70 p-4">
                    <h3 className="text-sm font-semibold text-slate-900">
                      Model / Accepted Answer
                    </h3>
                    {medium === "en" ? (
                      <div className="space-y-1.5">
                        <Label htmlFor="ans_en">Accepted Answer (English)</Label>
                        <Textarea
                          id="ans_en"
                          rows={3}
                          placeholder="Provide the marking scheme or accepted answer in English..."
                          value={draft.accepted_answer_en}
                          onChange={(e) =>
                            updateDraft({ accepted_answer_en: e.target.value })
                          }
                        />
                      </div>
                    ) : (
                      <div className="space-y-1.5">
                        <Label htmlFor="ans_si">Accepted Answer (Sinhala)</Label>
                        <Textarea
                          id="ans_si"
                          rows={3}
                          placeholder="පිළිගත් පිළිතුර සිංහලෙන් ඇතුළත් කරන්න..."
                          value={draft.accepted_answer_si}
                          onChange={(e) =>
                            updateDraft({ accepted_answer_si: e.target.value })
                          }
                        />
                      </div>
                    )}
                  </div>
                )}

                {/* Explanation (for all question types) */}
                <div className="space-y-4 rounded-xl border border-slate-200 bg-white p-4">
                  <h3 className="text-sm font-semibold text-slate-900">
                    Answer Explanation
                  </h3>
                  {medium === "en" ? (
                    <div className="space-y-1.5">
                      <Label htmlFor="exp_en">Explanation (English)</Label>
                      <Textarea
                        id="exp_en"
                        rows={3}
                        placeholder="Explain why the answer is correct..."
                        value={draft.explanation_en}
                        onChange={(e) =>
                          updateDraft({ explanation_en: e.target.value })
                        }
                      />
                    </div>
                  ) : (
                    <div className="space-y-1.5">
                      <Label htmlFor="exp_si">Explanation (Sinhala)</Label>
                      <Textarea
                        id="exp_si"
                        rows={3}
                        placeholder="පැහැදිලි කිරීම සිංහලෙන්..."
                        value={draft.explanation_si}
                        onChange={(e) =>
                          updateDraft({ explanation_si: e.target.value })
                        }
                      />
                    </div>
                  )}
                </div>
              </CardContent>
            ) : null}
          </Card>
        </div>
      )}

      {/* Preview Modal */}
      <Modal open={previewOpen} onOpenChange={setPreviewOpen}>
        <ModalContent className="max-w-2xl">
          <ModalHeader>
            <ModalTitle>
              Question #{draft?.question_number} Preview
            </ModalTitle>
            <ModalDescription>
              How this question and its explanation appear to students.
            </ModalDescription>
          </ModalHeader>
          {draft && (
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <Badge>{QUESTION_TYPE_LABELS[draft.question_type]}</Badge>
                <Badge variant="outline">{draft.marks} Marks</Badge>
              </div>
              <div className="space-y-1 rounded-lg bg-slate-50 p-4">
                <p className="whitespace-pre-wrap text-sm font-medium text-slate-900">
                  {medium === "si"
                    ? draft.question_si || "(සිංහල ප්‍රශ්න පෙළ තවම ඇතුළත් කර නැත)"
                    : draft.question_en || "(No English question text yet)"}
                </p>
              </div>
              {previewImageUrl && (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={previewImageUrl}
                  alt="Question diagram"
                  className="mx-auto max-h-60 rounded-lg border border-slate-200 object-contain"
                />
              )}
              {draft.question_type === "mcq" ? (
                <div className="space-y-2">
                  {draft.options
                    .filter((o) =>
                      medium === "si" ? Boolean(o.option_si) : Boolean(o.option_en)
                    )
                    .map((o) => (
                      <div
                        key={o.option_key}
                        className={`flex items-start gap-2.5 rounded-lg border p-3 text-sm ${
                          o.is_correct
                            ? "border-emerald-500 bg-emerald-50 text-emerald-950"
                            : "border-slate-200 bg-white text-slate-700"
                        }`}
                      >
                        <span className="font-semibold">({o.option_key})</span>
                        <div className="flex-1">
                          <p>{medium === "si" ? o.option_si : o.option_en}</p>
                        </div>
                        {o.is_correct && (
                          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-700" />
                        )}
                      </div>
                    ))}
                </div>
              ) : (
                <div className="rounded-lg border border-emerald-200 bg-emerald-50/60 p-4 text-sm">
                  <p className="text-xs font-semibold uppercase tracking-wide text-emerald-800">
                    Accepted Answer
                  </p>
                  <p className="mt-1 whitespace-pre-wrap text-slate-800">
                    {(medium === "si"
                      ? draft.accepted_answer_si
                      : draft.accepted_answer_en) || "—"}
                  </p>
                </div>
              )}

              {(medium === "si" ? draft.explanation_si : draft.explanation_en) && (
                <div className="rounded-lg border border-slate-200 bg-slate-50 p-4 text-sm">
                  <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Explanation
                  </p>
                  <p className="mt-1 whitespace-pre-wrap text-slate-700">
                    {medium === "si" ? draft.explanation_si : draft.explanation_en}
                  </p>
                </div>
              )}
            </div>
          )}
          <ModalFooter>
            <Button variant="outline" onClick={() => setPreviewOpen(false)}>
              Close Preview
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(o) => !o && setDeleteTarget(null)}
        title={`Delete Question #${deleteTarget?.question_number}?`}
        description="This permanently removes the question along with its options and explanation from Supabase."
        confirmLabel="Delete Question"
        destructive
        loading={deleting}
        onConfirm={handleDelete}
      />
    </div>
  );
}
