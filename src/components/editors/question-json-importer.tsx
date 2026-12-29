"use client";

import * as React from "react";
import {
  AlertCircle,
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  Code2,
  Copy,
  FileJson,
  ListOrdered,
  Loader2,
  Sparkles,
  Trash2,
  Upload,
} from "lucide-react";
import { toast } from "sonner";
import type { OptionKey, PaperMedium, QuestionType } from "@/types/database.types";
import type { QuestionFull } from "@/services/question-service";
import { saveBulkQuestionsAction } from "@/app/actions/content-actions";
import { questionSchema, type QuestionInput } from "@/lib/validations/schemas";
import {
  OPTION_KEYS,
  PAPER_MEDIUM_LABELS,
  QUESTION_TYPE_LABELS,
} from "@/lib/utils/constants";
import { Button } from "@/components/ui/button";
import { Badge, CardContent } from "@/components/ui/card";
import { Input, Label, Textarea } from "@/components/ui/input";

interface QueuedQuestion {
  key: string;
  input: QuestionInput;
  errors: string[];
}

function buildMixedTemplate(startNumber: number, medium: PaperMedium) {
  if (medium === "si") {
    return [
      {
        question_number: startNumber,
        question_type: "mcq",
        marks: 1,
        question_si: "සෛලයේ ශක්ති මධ්‍යස්ථානය ලෙස හඳුන්වන ඉන්ද්‍රියිකාව කුමක්ද?",
        options: [
          { option_key: "A", option_si: "න්‍යෂ්ටිය", is_correct: false },
          { option_key: "B", option_si: "මයිටොකොන්ඩ්‍රියා", is_correct: true },
          { option_key: "C", option_si: "රයිබොසෝමය", is_correct: false },
          { option_key: "D", option_si: "ගොල්ගි දේහය", is_correct: false },
        ],
        explanation_si: "මයිටොකොන්ඩ්‍රියා මගින් සෛලයට අවශ්‍ය ATP බහුතරයක් නිපදවයි.",
      },
      {
        question_number: startNumber + 1,
        question_type: "short_answer",
        marks: 2,
        question_si: "ආස්‍රැතිය අර්ථ දක්වන්න.",
        accepted_answer_si:
          "අර්ධ පාරගම්‍ය පටලයක් හරහා වැඩි ජල විභවයක සිට අඩු ජල විභවයක් දක්වා ජල අණු ගමන් කිරීම.",
        explanation_si: "ආස්‍රැතිය යනු අක්‍රීය පරිවහන ක්‍රියාවලියකි.",
      },
      {
        question_number: startNumber + 2,
        question_type: "essay",
        marks: 10,
        question_si: "ප්‍රභාසංශ්ලේෂණයේ ප්‍රධාන අදියර දෙක විස්තර කරන්න.",
        accepted_answer_si:
          "1. තයිලකොයිඩ පටල තුළ සිදුවන ආලෝක ප්‍රතික්‍රියාව. 2. පූරකය තුළ සිදුවන අඳුරු ප්‍රතික්‍රියාව (කැල්වින් චක්‍රය).",
        explanation_si: "ආදාන, ප්‍රතිදාන සහ සිදුවන ස්ථාන ඇතුළත් කරන්න.",
      },
    ];
  }

  return [
    {
      question_number: startNumber,
      question_type: "mcq",
      marks: 1,
      question_en: "Which organelle is known as the powerhouse of the cell?",
      options: [
        { option_key: "A", option_en: "Nucleus", is_correct: false },
        { option_key: "B", option_en: "Mitochondria", is_correct: true },
        { option_key: "C", option_en: "Ribosome", is_correct: false },
        { option_key: "D", option_en: "Golgi apparatus", is_correct: false },
      ],
      explanation_en: "Mitochondria generate most of the cell's supply of ATP.",
    },
    {
      question_number: startNumber + 1,
      question_type: "short_answer",
      marks: 2,
      question_en: "Define osmosis.",
      accepted_answer_en:
        "Net movement of water molecules from a region of higher water potential to lower water potential through a semi-permeable membrane.",
      explanation_en: "Osmosis is a passive transport process.",
    },
    {
      question_number: startNumber + 2,
      question_type: "essay",
      marks: 10,
      question_en: "Explain the two main stages of photosynthesis.",
      accepted_answer_en:
        "1. Light-dependent reactions in the thylakoid membranes. 2. Light-independent reactions (Calvin cycle) in the stroma.",
      explanation_en: "Include inputs, outputs, and exact locations.",
    },
  ];
}

function buildMcqTemplate(startNumber: number, medium: PaperMedium) {
  if (medium === "si") {
    return [
      {
        question_number: startNumber,
        question_type: "mcq",
        marks: 1,
        question_si: "නියැදි බහුවරණ ප්‍රශ්නය 1?",
        options: [
          { option_key: "A", option_si: "විකල්පය A", is_correct: true },
          { option_key: "B", option_si: "විකල්පය B", is_correct: false },
          { option_key: "C", option_si: "විකල්පය C", is_correct: false },
          { option_key: "D", option_si: "විකල්පය D", is_correct: false },
        ],
        explanation_si: "ප්‍රශ්නය 1 සඳහා පැහැදිලි කිරීම.",
      },
      {
        question_number: startNumber + 1,
        question_type: "mcq",
        marks: 1,
        question_si: "නියැදි බහුවරණ ප්‍රශ්නය 2?",
        options: [
          { option_key: "A", option_si: "විකල්පය A", is_correct: false },
          { option_key: "B", option_si: "විකල්පය B", is_correct: true },
          { option_key: "C", option_si: "විකල්පය C", is_correct: false },
          { option_key: "D", option_si: "විකල්පය D", is_correct: false },
        ],
        explanation_si: "ප්‍රශ්නය 2 සඳහා පැහැදිලි කිරීම.",
      },
    ];
  }

  return [
    {
      question_number: startNumber,
      question_type: "mcq",
      marks: 1,
      question_en: "Sample MCQ Question 1?",
      options: [
        { option_key: "A", option_en: "Option A", is_correct: true },
        { option_key: "B", option_en: "Option B", is_correct: false },
        { option_key: "C", option_en: "Option C", is_correct: false },
        { option_key: "D", option_en: "Option D", is_correct: false },
      ],
      explanation_en: "Explanation for question 1.",
    },
    {
      question_number: startNumber + 1,
      question_type: "mcq",
      marks: 1,
      question_en: "Sample MCQ Question 2?",
      options: [
        { option_key: "A", option_en: "Option A", is_correct: false },
        { option_key: "B", option_en: "Option B", is_correct: true },
        { option_key: "C", option_en: "Option C", is_correct: false },
        { option_key: "D", option_en: "Option D", is_correct: false },
      ],
      explanation_en: "Explanation for question 2.",
    },
  ];
}

function normalizeRawQuestion(
  raw: Record<string, unknown>,
  paperId: string,
  fallbackNumber: number
): QuestionInput {
  const qTypeRaw = typeof raw.question_type === "string" ? raw.question_type.trim() : "mcq";
  const questionType: QuestionType =
    qTypeRaw === "short_answer" || qTypeRaw === "essay" ? qTypeRaw : "mcq";

  const parsedNum = Number(raw.question_number);
  const questionNumber =
    Number.isInteger(parsedNum) && parsedNum >= 1 ? parsedNum : fallbackNumber;

  const parsedMarks = Number(raw.marks);
  const marks = !Number.isNaN(parsedMarks) && parsedMarks >= 0 ? parsedMarks : 1;

  const correctKeyFromRoot =
    typeof raw.correct_option_key === "string"
      ? raw.correct_option_key.trim().toUpperCase()
      : null;

  let options: QuestionInput["options"];
  if (questionType === "mcq" && Array.isArray(raw.options)) {
    options = raw.options
      .map((item, idx) => {
        if (!item || typeof item !== "object") return null;
        const opt = item as Record<string, unknown>;
        const rawKey =
          typeof opt.option_key === "string"
            ? opt.option_key.trim().toUpperCase()
            : OPTION_KEYS[idx] ?? "A";
        const optionKey = (OPTION_KEYS.includes(rawKey as OptionKey)
          ? rawKey
          : OPTION_KEYS[idx] ?? "A") as OptionKey;

        const isCorrect =
          typeof opt.is_correct === "boolean"
            ? opt.is_correct
            : correctKeyFromRoot === optionKey;

        return {
          option_key: optionKey,
          option_en: typeof opt.option_en === "string" ? opt.option_en : "",
          option_si: typeof opt.option_si === "string" ? opt.option_si : "",
          is_correct: isCorrect,
        };
      })
      .filter((o): o is NonNullable<typeof o> => o !== null);
  }

  return {
    question_set_id: paperId,
    question_number: questionNumber,
    question_en: typeof raw.question_en === "string" ? raw.question_en : "",
    question_si: typeof raw.question_si === "string" ? raw.question_si : "",
    question_type: questionType,
    marks,
    image_path: typeof raw.image_path === "string" ? raw.image_path : null,
    options,
    accepted_answer_en:
      typeof raw.accepted_answer_en === "string" ? raw.accepted_answer_en : "",
    accepted_answer_si:
      typeof raw.accepted_answer_si === "string" ? raw.accepted_answer_si : "",
    explanation_en:
      typeof raw.explanation_en === "string" ? raw.explanation_en : "",
    explanation_si:
      typeof raw.explanation_si === "string" ? raw.explanation_si : "",
  };
}

function validateQueue(
  items: QuestionInput[],
  existingNumbers: Set<number>,
  medium: PaperMedium
): QueuedQuestion[] {
  const counts = new Map<number, number>();
  for (const item of items) {
    counts.set(item.question_number, (counts.get(item.question_number) ?? 0) + 1);
  }

  return items.map((input, idx) => {
    const errors: string[] = [];
    const parsed = questionSchema.safeParse(input);
    if (!parsed.success) {
      for (const issue of parsed.error.issues) {
        errors.push(issue.message);
      }
    }
    if (medium === "si" && (input.question_si?.trim().length ?? 0) < 2) {
      errors.push("Sinhala question text (`question_si`) is required for this Sinhala medium paper.");
    }
    if (medium === "en" && (input.question_en?.trim().length ?? 0) < 2) {
      errors.push("English question text (`question_en`) is required for this English medium paper.");
    }
    if ((counts.get(input.question_number) ?? 0) > 1) {
      errors.push(`Duplicate question number #${input.question_number} in this batch.`);
    }
    if (existingNumbers.has(input.question_number)) {
      errors.push(`Q#${input.question_number} already exists in this paper.`);
    }

    return {
      key: `${idx}-${input.question_number}`,
      input,
      errors,
    };
  });
}

export function QuestionJsonImporter({
  paperId,
  medium,
  existingQuestions,
  onImported,
}: {
  paperId: string;
  medium: PaperMedium;
  existingQuestions: QuestionFull[];
  onImported: (created: QuestionFull[]) => void;
}) {
  const nextAvailableNumber = React.useMemo(
    () =>
      existingQuestions.length > 0
        ? Math.max(...existingQuestions.map((q) => q.question_number)) + 1
        : 1,
    [existingQuestions]
  );

  const existingNumbers = React.useMemo(
    () => new Set(existingQuestions.map((q) => q.question_number)),
    [existingQuestions]
  );

  const [rawJson, setRawJson] = React.useState("");
  const [parseError, setParseError] = React.useState<string | null>(null);
  const [queue, setQueue] = React.useState<QuestionInput[]>([]);
  const [customStartNum, setCustomStartNum] = React.useState<number | null>(null);
  const startNum = customStartNum ?? nextAvailableNumber;
  const [showSchema, setShowSchema] = React.useState<boolean>(false);
  const [submitting, setSubmitting] = React.useState(false);
  const fileInputRef = React.useRef<HTMLInputElement | null>(null);

  const parseAndLoadQueue = React.useCallback(
    (text: string, autoNumberBase?: number) => {
      setRawJson(text);
      const trimmed = text.trim();
      if (!trimmed) {
        setParseError(null);
        setQueue([]);
        return;
      }

      try {
        const parsed = JSON.parse(trimmed) as unknown;
        let items: unknown[];
        if (Array.isArray(parsed)) {
          items = parsed;
        } else if (
          parsed &&
          typeof parsed === "object" &&
          Array.isArray((parsed as { questions?: unknown }).questions)
        ) {
          items = (parsed as { questions: unknown[] }).questions;
        } else if (parsed && typeof parsed === "object") {
          items = [parsed];
        } else {
          setParseError(
            "JSON must be an array of question objects `[...]`, a `{ \"questions\": [...] }` object, or a single question object `{...}`."
          );
          setQueue([]);
          return;
        }

        const base = autoNumberBase ?? nextAvailableNumber;
        const normalized = items.map((item, idx) => {
          const obj =
            item && typeof item === "object"
              ? (item as Record<string, unknown>)
              : {};
          return normalizeRawQuestion(obj, paperId, base + idx);
        });

        setParseError(null);
        setQueue(normalized);
      } catch (err) {
        setParseError(
          err instanceof Error ? `Invalid JSON: ${err.message}` : "Invalid JSON syntax."
        );
        setQueue([]);
      }
    },
    [nextAvailableNumber, paperId]
  );

  const validatedQueue = React.useMemo(
    () => validateQueue(queue, existingNumbers, medium),
    [queue, existingNumbers, medium]
  );

  const hasErrors = validatedQueue.some((item) => item.errors.length > 0);
  const validCount = validatedQueue.filter((item) => item.errors.length === 0).length;

  const syncJsonFromQueue = (nextQueue: QuestionInput[]) => {
    setQueue(nextQueue);
    const cleanForJson = nextQueue.map((item) => {
      const copy: Partial<QuestionInput> = { ...item };
      delete copy.question_set_id;
      return copy;
    });
    setRawJson(JSON.stringify(cleanForJson, null, 2));
    setParseError(null);
  };

  const handleAutoNumber = () => {
    if (queue.length === 0) return;
    const base = Math.max(1, startNum || 1);
    const renumbered = queue.map((q, idx) => ({
      ...q,
      question_number: base + idx,
    }));
    syncJsonFromQueue(renumbered);
    toast.success(`Renumbered ${renumbered.length} questions starting from Q${base}.`);
  };

  const moveQueuedItem = (idx: number, direction: -1 | 1) => {
    const target = idx + direction;
    if (target < 0 || target >= queue.length) return;
    const next = [...queue];
    const [moved] = next.splice(idx, 1);
    next.splice(target, 0, moved);

    // Swap or renumber sequentially from the first item's number or startNum
    const base = Math.min(
      ...next.map((q) => q.question_number),
      startNum || nextAvailableNumber
    );
    const renumbered = next.map((q, i) => ({
      ...q,
      question_number: (base > 0 ? base : 1) + i,
    }));
    syncJsonFromQueue(renumbered);
  };

  const removeQueuedItem = (idx: number) => {
    const next = queue.filter((_, i) => i !== idx);
    if (next.length === 0) {
      setQueue([]);
      setRawJson("");
      setParseError(null);
      return;
    }
    syncJsonFromQueue(next);
  };

  const handleFormatJson = () => {
    if (!rawJson.trim()) return;
    try {
      const parsed = JSON.parse(rawJson);
      setRawJson(JSON.stringify(parsed, null, 2));
      setParseError(null);
    } catch {
      toast.error("Fix JSON syntax errors before formatting.");
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const text = typeof reader.result === "string" ? reader.result : "";
      parseAndLoadQueue(text);
      toast.success(`Loaded ${file.name}`);
    };
    reader.readAsText(file);
    e.target.value = "";
  };

  const handleCopySchema = async () => {
    const template = JSON.stringify(
      buildMixedTemplate(nextAvailableNumber, medium),
      null,
      2
    );
    await navigator.clipboard.writeText(template);
    toast.success("Sample JSON copied to clipboard.");
  };

  const handleJsonKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key !== "Tab") return;
    e.preventDefault();
    const el = e.currentTarget;
    const start = el.selectionStart;
    const end = el.selectionEnd;
    const next = `${rawJson.slice(0, start)}  ${rawJson.slice(end)}`;
    parseAndLoadQueue(next);
    requestAnimationFrame(() => {
      el.selectionStart = start + 2;
      el.selectionEnd = start + 2;
    });
  };

  const handleBulkSubmit = async () => {
    if (queue.length === 0 || hasErrors) return;
    setSubmitting(true);
    const res = await saveBulkQuestionsAction({
      question_set_id: paperId,
      questions: queue,
    });
    setSubmitting(false);

    if (!res.success || !res.data) {
      toast.error(res.error ?? "Failed to submit questions.");
      return;
    }

    toast.success(
      `Successfully submitted ${res.data.length} question${res.data.length === 1 ? "" : "s"}!`
    );
    setRawJson("");
    setQueue([]);
    setCustomStartNum(null);
    setParseError(null);
    onImported(res.data);
  };

  return (
    <CardContent className="space-y-5 p-5">
      {/* Header & Actions */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-4">
        <div>
          <h2 className="flex items-center gap-2 text-base font-semibold text-slate-900">
            <FileJson className="h-4 w-4 text-primary" />
            JSON Bulk Question Submit
          </h2>
          <p className="text-xs text-slate-500">
            Paste or upload a JSON array to submit multiple{" "}
            <span className="font-semibold text-slate-700">
              {PAPER_MEDIUM_LABELS[medium]} Medium
            </span>{" "}
            MCQ, Short Answer, or Essay questions at once.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setShowSchema((s) => !s)}
          >
            <Code2 className="h-3.5 w-3.5" />
            {showSchema ? "Hide JSON Format" : "Show JSON Format"}
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => fileInputRef.current?.click()}
          >
            <Upload className="h-3.5 w-3.5" />
            Upload .json
          </Button>
          <input
            ref={fileInputRef}
            type="file"
            accept=".json,application/json"
            className="hidden"
            onChange={handleFileUpload}
          />
          <Button
            type="button"
            size="sm"
            disabled={submitting || queue.length === 0 || hasErrors}
            onClick={() => void handleBulkSubmit()}
          >
            {submitting ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Sparkles className="h-3.5 w-3.5" />
            )}
            Submit {queue.length > 0 ? `${queue.length} ` : ""}Questions
          </Button>
        </div>
      </div>

      {/* JSON Input Area (Primary Editable Box) */}
      <div className="space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Label htmlFor="json-questions-input">
            Type or Paste Questions JSON
          </Label>
          <div className="flex flex-wrap items-center gap-1.5">
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="h-7 px-2 text-xs"
              onClick={() =>
                parseAndLoadQueue(
                  JSON.stringify(
                    buildMixedTemplate(nextAvailableNumber, medium),
                    null,
                    2
                  )
                )
              }
            >
              Load Mixed Example
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="h-7 px-2 text-xs"
              onClick={() =>
                parseAndLoadQueue(
                  JSON.stringify(
                    buildMcqTemplate(nextAvailableNumber, medium),
                    null,
                    2
                  )
                )
              }
            >
              Load MCQ Example
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="h-7 px-2 text-xs"
              onClick={() => void handleCopySchema()}
            >
              <Copy className="h-3 w-3" />
              Copy Template
            </Button>
            {rawJson.trim() && (
              <>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="h-7 px-2 text-xs"
                  onClick={handleFormatJson}
                >
                  Format JSON
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="h-7 px-2 text-xs text-slate-500"
                  onClick={() => {
                    setRawJson("");
                    setQueue([]);
                    setParseError(null);
                  }}
                >
                  Clear
                </Button>
              </>
            )}
          </div>
        </div>

        <Textarea
          id="json-questions-input"
          rows={14}
          spellCheck={false}
          autoFocus
          className="min-h-[260px] resize-y font-mono text-xs leading-relaxed"
          placeholder={
            medium === "si"
              ? `[\n  {\n    "question_number": ${nextAvailableNumber},\n    "question_type": "mcq",\n    "marks": 1,\n    "question_si": "සිංහල ප්‍රශ්නය ඇතුළත් කරන්න...",\n    "options": [\n      { "option_key": "A", "option_si": "විකල්පය A", "is_correct": true },\n      { "option_key": "B", "option_si": "විකල්පය B", "is_correct": false }\n    ]\n  }\n]`
              : `[\n  {\n    "question_number": ${nextAvailableNumber},\n    "question_type": "mcq",\n    "marks": 1,\n    "question_en": "Enter English question...",\n    "options": [\n      { "option_key": "A", "option_en": "Option A", "is_correct": true },\n      { "option_key": "B", "option_en": "Option B", "is_correct": false }\n    ]\n  }\n]`
          }
          value={rawJson}
          onChange={(e) => parseAndLoadQueue(e.target.value)}
          onKeyDown={handleJsonKeyDown}
        />

        {parseError && (
          <div className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-700">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{parseError}</span>
          </div>
        )}
      </div>

      {/* Collapsible JSON Type / Format Reference */}
      {showSchema && (
        <div className="space-y-2 rounded-xl border border-slate-200 bg-slate-50/80 p-4">
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-700">
              JSON Format &amp; Supported Fields (Read-Only Reference)
            </h3>
            <p className="text-xs text-slate-500">
              Accepts an array <code className="rounded bg-slate-200/70 px-1">[...]</code> of questions.{" "}
              <code className="rounded bg-slate-200/70 px-1">question_type</code>:{" "}
              <code className="rounded bg-slate-200/70 px-1">&quot;mcq&quot;</code> |{" "}
              <code className="rounded bg-slate-200/70 px-1">&quot;short_answer&quot;</code> |{" "}
              <code className="rounded bg-slate-200/70 px-1">&quot;essay&quot;</code>.{" "}
              If <code className="rounded bg-slate-200/70 px-1">question_number</code> is omitted, order is auto-assigned from Q{nextAvailableNumber}.
            </p>
          </div>

          <pre className="max-h-56 overflow-auto rounded-lg border border-slate-200 bg-slate-900 p-3 font-mono text-[11px] leading-relaxed text-slate-100">
            {JSON.stringify(buildMixedTemplate(nextAvailableNumber, medium), null, 2)}
          </pre>
        </div>
      )}

      {/* Submission Order & Validation Queue */}
      {validatedQueue.length > 0 && (
        <div className="space-y-3 rounded-xl border border-emerald-200/80 bg-emerald-50/20 p-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <ListOrdered className="h-4 w-4 text-primary" />
              <h3 className="text-sm font-semibold text-slate-900">
                Submission Order &amp; Preview ({validatedQueue.length} questions)
              </h3>
              {hasErrors ? (
                <Badge variant="destructive">{validatedQueue.length - validCount} with errors</Badge>
              ) : (
                <Badge variant="success">All {validCount} ready</Badge>
              )}
            </div>

            <div className="flex items-center gap-2">
              <Label htmlFor="auto-num-start" className="text-xs text-slate-600">
                Start #
              </Label>
              <Input
                id="auto-num-start"
                type="number"
                min={1}
                className="h-8 w-20 text-xs"
                value={startNum}
                onChange={(e) => setCustomStartNum(Number(e.target.value) || 1)}
              />
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleAutoNumber}
              >
                Auto-Number Order
              </Button>
            </div>
          </div>

          <div className="max-h-96 space-y-2 overflow-y-auto pr-1">
            {validatedQueue.map((item, idx) => {
              const q = item.input;
              const isValid = item.errors.length === 0;
              const correctOpt =
                q.question_type === "mcq"
                  ? q.options?.find((o) => o.is_correct)?.option_key
                  : null;

              return (
                <div
                  key={item.key}
                  className={`flex items-start gap-3 rounded-lg border p-3 text-xs transition-colors ${
                    isValid
                      ? "border-slate-200 bg-white"
                      : "border-red-300 bg-red-50/60"
                  }`}
                >
                  <span
                    className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-md font-bold ${
                      isValid
                        ? "bg-emerald-100 text-emerald-800"
                        : "bg-red-100 text-red-700"
                    }`}
                  >
                    Q{q.question_number}
                  </span>

                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <Badge variant="secondary" className="px-1.5 py-0 text-[10px]">
                        {QUESTION_TYPE_LABELS[q.question_type]}
                      </Badge>
                      <Badge variant="outline" className="px-1.5 py-0 text-[10px]">
                        {q.marks} {q.marks === 1 ? "mark" : "marks"}
                      </Badge>
                      {q.question_type === "mcq" && (
                        <span className="text-[11px] text-slate-500">
                          {q.options?.length ?? 0} options
                          {correctOpt ? ` · Correct: ${correctOpt}` : ""}
                        </span>
                      )}
                      {isValid ? (
                        <span className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-700">
                          <CheckCircle2 className="h-3 w-3" />
                          Valid
                        </span>
                      ) : null}
                    </div>

                    <p className="line-clamp-2 font-medium text-slate-900">
                      {medium === "si"
                        ? q.question_si || "(Missing Sinhala question text)"
                        : q.question_en || "(Missing English question text)"}
                    </p>

                    {!isValid && (
                      <ul className="mt-1 space-y-0.5 text-[11px] font-medium text-red-700">
                        {item.errors.map((err, i) => (
                          <li key={i}>• {err}</li>
                        ))}
                      </ul>
                    )}
                  </div>

                  <div className="flex shrink-0 items-center gap-1">
                    <button
                      type="button"
                      disabled={idx === 0}
                      title="Move up in order"
                      onClick={() => moveQueuedItem(idx, -1)}
                      className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-800 disabled:opacity-30"
                    >
                      <ArrowUp className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={idx === validatedQueue.length - 1}
                      title="Move down in order"
                      onClick={() => moveQueuedItem(idx, 1)}
                      className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-800 disabled:opacity-30"
                    >
                      <ArrowDown className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      title="Remove from batch"
                      onClick={() => removeQueuedItem(idx)}
                      className="rounded p-1 text-slate-400 hover:bg-red-50 hover:text-red-600"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </CardContent>
  );
}
