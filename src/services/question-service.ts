import "server-only";

import { logAdminActivity, requireAdminAction } from "@/lib/supabase/auth";
import { DEFAULT_PAGE_SIZE } from "@/lib/utils/constants";
import type {
  PaginatedResult,
  Question,
  QuestionAnswer,
  QuestionOption,
  QuestionType,
} from "@/types/database.types";
import type { QuestionInput } from "@/lib/validations/schemas";

export interface QuestionFull extends Question {
  options: QuestionOption[];
  answer: QuestionAnswer | null;
}

function formatDbError(error: {
  code?: string;
  message?: string;
  hint?: string | null;
}) {
  const parts = [error.message || "Database query failed."];
  if (error.code) parts.push(`[${error.code}]`);
  if (error.hint) parts.push(`Hint: ${error.hint}`);
  return new Error(parts.join(" "));
}

function normalizeQuestion(raw: Record<string, unknown>): QuestionFull {
  const options = Array.isArray(raw.question_options)
    ? ([...raw.question_options] as QuestionOption[]).sort((a, b) =>
        a.option_key.localeCompare(b.option_key)
      )
    : [];
  const answerRaw = raw.question_answers;
  const answer = Array.isArray(answerRaw)
    ? ((answerRaw[0] as QuestionAnswer | undefined) ?? null)
    : ((answerRaw as QuestionAnswer | null | undefined) ?? null);
  const setRel = Array.isArray(raw.question_sets)
    ? raw.question_sets[0]
    : raw.question_sets;

  return {
    ...(raw as unknown as Question),
    question_sets: (setRel as Question["question_sets"]) ?? null,
    options,
    answer,
  };
}

export async function listQuestionsForPaper(
  questionSetId: string
): Promise<QuestionFull[]> {
  const { supabase } = await requireAdminAction();
  const { data, error } = await supabase
    .from("questions")
    .select("*, question_options(*), question_answers(*)")
    .eq("question_set_id", questionSetId)
    .order("question_number", { ascending: true });

  if (error) throw formatDbError(error);
  return (data ?? []).map((row) => normalizeQuestion(row as Record<string, unknown>));
}

export async function listQuestionsPaginated(filters: {
  questionSetId?: string;
  questionType?: QuestionType | "all";
  subjectId?: string;
  search?: string;
  page?: number;
  pageSize?: number;
}): Promise<PaginatedResult<QuestionFull>> {
  const { supabase } = await requireAdminAction();
  const page = Math.max(1, filters.page ?? 1);
  const pageSize = Math.min(100, Math.max(1, filters.pageSize ?? DEFAULT_PAGE_SIZE));
  const from = (page - 1) * pageSize;
  const to = from + pageSize - 1;

  let filteredSetIds: string[] | null = null;
  if (filters.subjectId && filters.subjectId !== "all") {
    const { data: setRows } = await supabase
      .from("question_sets")
      .select("id")
      .eq("subject_id", filters.subjectId);
    filteredSetIds = (setRows ?? []).map((r) => r.id);
    if (filteredSetIds.length === 0) {
      return { data: [], total: 0, page, pageSize, totalPages: 1 };
    }
  }

  let query = supabase
    .from("questions")
    .select(
      "*, question_options(*), question_answers(*), question_sets(id, title_en, set_type, year, subject_id)",
      { count: "exact" }
    )
    .order("question_number", { ascending: true })
    .range(from, to);

  if (filters.questionSetId && filters.questionSetId !== "all") {
    query = query.eq("question_set_id", filters.questionSetId);
  } else if (filteredSetIds) {
    query = query.in("question_set_id", filteredSetIds);
  }

  if (filters.questionType && filters.questionType !== "all") {
    query = query.eq("question_type", filters.questionType);
  }

  if (filters.search?.trim()) {
    const s = filters.search.trim();
    query = query.or(`question_en.ilike.%${s}%,question_si.ilike.%${s}%`);
  }

  const { data, count, error } = await query;
  if (error) throw formatDbError(error);

  const total = count ?? 0;
  return {
    data: (data ?? []).map((row) => normalizeQuestion(row as Record<string, unknown>)),
    total,
    page,
    pageSize,
    totalPages: Math.max(1, Math.ceil(total / pageSize)),
  };
}

export async function saveQuestionWithRelations(
  input: QuestionInput
): Promise<QuestionFull> {
  const { supabase, admin } = await requireAdminAction();

  let questionId = input.id;
  const isNew = !questionId;

  const resolvedQuestionEn = input.question_en?.trim() || input.question_si?.trim() || "";

  if (isNew) {
    const { data, error } = await supabase
      .from("questions")
      .insert({
        question_set_id: input.question_set_id,
        question_number: input.question_number,
        question_en: resolvedQuestionEn,
        question_si: input.question_si || null,
        question_type: input.question_type,
        marks: input.marks,
        image_path: input.image_path || null,
      })
      .select()
      .single();

    if (error || !data) throw error ? formatDbError(error) : new Error("Failed to create question.");
    questionId = data.id;
  } else {
    const { error } = await supabase
      .from("questions")
      .update({
        question_number: input.question_number,
        question_en: resolvedQuestionEn,
        question_si: input.question_si || null,
        question_type: input.question_type,
        marks: input.marks,
        image_path: input.image_path || null,
      })
      .eq("id", questionId);

    if (error) throw formatDbError(error);
  }

  // Sync MCQ options cleanly
  await supabase.from("question_options").delete().eq("question_id", questionId);

  if (input.question_type === "mcq" && input.options && input.options.length > 0) {
    const nonEmptyOptions = input.options.filter(
      (opt) =>
        opt.option_en.trim().length > 0 ||
        (opt.option_si?.trim().length ?? 0) > 0
    );

    if (nonEmptyOptions.length > 0) {
      const { error: optError } = await supabase.from("question_options").insert(
        nonEmptyOptions.map((opt) => ({
          question_id: questionId,
          option_key: opt.option_key,
          option_en: opt.option_en.trim() || opt.option_si?.trim() || "",
          option_si: opt.option_si || null,
        }))
      );

      if (optError) throw formatDbError(optError);
    }
  }

  // Sync question_answers record (correct_option_key for MCQ + accepted answer for short/essay + explanations)
  const correctOption =
    input.question_type === "mcq"
      ? (input.options ?? []).find((o) => o.is_correct)
      : undefined;

  const correctOptionKey =
    input.question_type === "mcq" ? (correctOption?.option_key ?? null) : null;

  const acceptedEn =
    input.question_type === "mcq" ? null : input.accepted_answer_en || null;

  const acceptedSi =
    input.question_type === "mcq" ? null : input.accepted_answer_si || null;

  const hasAnswerData = Boolean(
    correctOptionKey ||
      acceptedEn ||
      acceptedSi ||
      input.explanation_en?.trim() ||
      input.explanation_si?.trim()
  );

  if (hasAnswerData) {
    const { error: ansError } = await supabase
      .from("question_answers")
      .upsert(
        {
          question_id: questionId,
          correct_option_key: correctOptionKey,
          accepted_answer_en: acceptedEn,
          accepted_answer_si: acceptedSi,
          explanation_en: input.explanation_en || null,
          explanation_si: input.explanation_si || null,
        },
        { onConflict: "question_id" }
      );
    if (ansError) throw formatDbError(ansError);
  } else {
    await supabase.from("question_answers").delete().eq("question_id", questionId);
  }

  await logAdminActivity(supabase, admin, {
    action: isNew ? "created" : "updated",
    entity_type: "question",
    entity_id: questionId,
    entity_title: `Q${input.question_number}: ${resolvedQuestionEn.slice(0, 60)}`,
    metadata: {
      question_set_id: input.question_set_id,
      question_type: input.question_type,
    },
  });

  const { data: fresh, error: freshError } = await supabase
    .from("questions")
    .select("*, question_options(*), question_answers(*)")
    .eq("id", questionId)
    .single();

  if (freshError || !fresh) {
    throw freshError ?? new Error("Question saved, but failed to reload record.");
  }

  return normalizeQuestion(fresh as Record<string, unknown>);
}

export async function saveBulkQuestionsWithRelations(
  questionSetId: string,
  inputs: QuestionInput[]
): Promise<QuestionFull[]> {
  const { supabase, admin } = await requireAdminAction();
  if (inputs.length === 0) return [];

  // 1. Check for duplicate question numbers within the batch
  const seen = new Set<number>();
  const batchDupes = new Set<number>();
  for (const item of inputs) {
    if (seen.has(item.question_number)) {
      batchDupes.add(item.question_number);
    }
    seen.add(item.question_number);
  }
  if (batchDupes.size > 0) {
    const list = Array.from(batchDupes)
      .sort((a, b) => a - b)
      .map((n) => `#${n}`)
      .join(", ");
    throw new Error(`Duplicate question numbers in JSON batch: ${list}.`);
  }

  // 2. Check for collisions with existing questions in this paper
  const numbers = inputs.map((q) => q.question_number);
  const { data: existingRows, error: existingError } = await supabase
    .from("questions")
    .select("question_number")
    .eq("question_set_id", questionSetId)
    .in("question_number", numbers);

  if (existingError) throw formatDbError(existingError);

  if (existingRows && existingRows.length > 0) {
    const conflicts = existingRows
      .map((r) => `#${r.question_number}`)
      .join(", ");
    throw new Error(
      `Question number(s) already exist in this paper: ${conflicts}. Renumber or use auto-numbering before submitting.`
    );
  }

  // 3. Batch insert questions
  const sortedInputs = [...inputs].sort(
    (a, b) => a.question_number - b.question_number
  );

  const { data: insertedQuestions, error: insertError } = await supabase
    .from("questions")
    .insert(
      sortedInputs.map((input) => ({
        question_set_id: questionSetId,
        question_number: input.question_number,
        question_en: input.question_en?.trim() || input.question_si?.trim() || "",
        question_si: input.question_si || null,
        question_type: input.question_type,
        marks: input.marks,
        image_path: input.image_path || null,
      }))
    )
    .select();

  if (insertError || !insertedQuestions) {
    throw insertError
      ? formatDbError(insertError)
      : new Error("Failed to insert questions.");
  }

  const idByNumber = new Map<number, string>(
    insertedQuestions.map((row) => [row.question_number, row.id])
  );

  // 4. Batch insert MCQ options
  const optionsToInsert: {
    question_id: string;
    option_key: string;
    option_en: string;
    option_si: string | null;
  }[] = [];

  // 5. Batch insert answers & explanations
  const answersToInsert: {
    question_id: string;
    correct_option_key: string | null;
    accepted_answer_en: string | null;
    accepted_answer_si: string | null;
    explanation_en: string | null;
    explanation_si: string | null;
  }[] = [];

  for (const input of sortedInputs) {
    const qId = idByNumber.get(input.question_number);
    if (!qId) continue;

    if (input.question_type === "mcq" && input.options && input.options.length > 0) {
      for (const opt of input.options) {
        if (
          opt.option_en.trim().length > 0 ||
          (opt.option_si?.trim().length ?? 0) > 0
        ) {
          optionsToInsert.push({
            question_id: qId,
            option_key: opt.option_key,
            option_en: opt.option_en.trim() || opt.option_si?.trim() || "",
            option_si: opt.option_si || null,
          });
        }
      }
    }

    const correctOption =
      input.question_type === "mcq"
        ? (input.options ?? []).find((o) => o.is_correct)
        : undefined;
    const correctOptionKey =
      input.question_type === "mcq" ? (correctOption?.option_key ?? null) : null;
    const acceptedEn =
      input.question_type === "mcq" ? null : input.accepted_answer_en || null;
    const acceptedSi =
      input.question_type === "mcq" ? null : input.accepted_answer_si || null;

    const hasAnswerData = Boolean(
      correctOptionKey ||
        acceptedEn ||
        acceptedSi ||
        input.explanation_en?.trim() ||
        input.explanation_si?.trim()
    );

    if (hasAnswerData) {
      answersToInsert.push({
        question_id: qId,
        correct_option_key: correctOptionKey,
        accepted_answer_en: acceptedEn,
        accepted_answer_si: acceptedSi,
        explanation_en: input.explanation_en || null,
        explanation_si: input.explanation_si || null,
      });
    }
  }

  if (optionsToInsert.length > 0) {
    const { error: optError } = await supabase
      .from("question_options")
      .insert(optionsToInsert);
    if (optError) throw formatDbError(optError);
  }

  if (answersToInsert.length > 0) {
    const { error: ansError } = await supabase
      .from("question_answers")
      .insert(answersToInsert);
    if (ansError) throw formatDbError(ansError);
  }

  await logAdminActivity(supabase, admin, {
    action: "created",
    entity_type: "question",
    entity_id: questionSetId,
    entity_title: `Bulk imported ${insertedQuestions.length} questions (Q${sortedInputs[0].question_number}–Q${sortedInputs[sortedInputs.length - 1].question_number})`,
    metadata: {
      question_set_id: questionSetId,
      count: insertedQuestions.length,
    },
  });

  const insertedIds = insertedQuestions.map((q) => q.id);
  const { data: freshRows, error: freshError } = await supabase
    .from("questions")
    .select("*, question_options(*), question_answers(*)")
    .in("id", insertedIds)
    .order("question_number", { ascending: true });

  if (freshError || !freshRows) {
    throw freshError ?? new Error("Questions saved, but failed to reload records.");
  }

  return freshRows.map((row) => normalizeQuestion(row as Record<string, unknown>));
}

export async function duplicateQuestion(id: string): Promise<QuestionFull> {
  const { supabase, admin } = await requireAdminAction();
  const { data: orig, error } = await supabase
    .from("questions")
    .select("*, question_options(*), question_answers(*)")
    .eq("id", id)
    .single();

  if (error || !orig) throw error ?? new Error("Question not found.");

  const { data: maxRow } = await supabase
    .from("questions")
    .select("question_number")
    .eq("question_set_id", orig.question_set_id)
    .order("question_number", { ascending: false })
    .limit(1)
    .maybeSingle();

  const nextNum = (maxRow?.question_number ?? orig.question_number) + 1;

  const { data: copy, error: insertError } = await supabase
    .from("questions")
    .insert({
      question_set_id: orig.question_set_id,
      question_number: nextNum,
      question_en: `${orig.question_en} (Copy)`,
      question_si: orig.question_si,
      question_type: orig.question_type,
      marks: orig.marks,
      image_path: orig.image_path,
    })
    .select()
    .single();

  if (insertError || !copy) throw insertError ? formatDbError(insertError) : new Error("Failed to duplicate question.");

  if (Array.isArray(orig.question_options) && orig.question_options.length > 0) {
    await supabase.from("question_options").insert(
      orig.question_options.map((opt: Record<string, unknown>) => ({
        question_id: copy.id,
        option_key: opt.option_key,
        option_en: opt.option_en,
        option_si: opt.option_si,
      }))
    );
  }

  const ans = Array.isArray(orig.question_answers)
    ? orig.question_answers[0]
    : orig.question_answers;
  if (ans) {
    await supabase.from("question_answers").insert({
      question_id: copy.id,
      correct_option_key: ans.correct_option_key,
      accepted_answer_en: ans.accepted_answer_en,
      accepted_answer_si: ans.accepted_answer_si,
      explanation_en: ans.explanation_en,
      explanation_si: ans.explanation_si,
    });
  }

  await logAdminActivity(supabase, admin, {
    action: "duplicated",
    entity_type: "question",
    entity_id: copy.id,
    entity_title: `Q${nextNum}: ${copy.question_en.slice(0, 60)}`,
  });

  const { data: fresh } = await supabase
    .from("questions")
    .select("*, question_options(*), question_answers(*)")
    .eq("id", copy.id)
    .single();

  return normalizeQuestion((fresh ?? copy) as Record<string, unknown>);
}

export async function reorderQuestions(
  questionSetId: string,
  orderedIds: string[]
): Promise<void> {
  const { supabase, admin } = await requireAdminAction();

  // Two-pass update avoids unique (question_set_id, question_number) collisions
  await Promise.all(
    orderedIds.map((id, index) =>
      supabase
        .from("questions")
        .update({ question_number: 10000 + index })
        .eq("id", id)
        .eq("question_set_id", questionSetId)
    )
  );

  await Promise.all(
    orderedIds.map((id, index) =>
      supabase
        .from("questions")
        .update({ question_number: index + 1 })
        .eq("id", id)
        .eq("question_set_id", questionSetId)
    )
  );

  await logAdminActivity(supabase, admin, {
    action: "updated",
    entity_type: "question",
    entity_id: questionSetId,
    entity_title: `Reordered ${orderedIds.length} questions`,
  });
}

export async function deleteQuestion(id: string): Promise<void> {
  const { supabase, admin } = await requireAdminAction();
  const { data: existing } = await supabase
    .from("questions")
    .select("question_number, question_en")
    .eq("id", id)
    .maybeSingle();

  await Promise.all([
    supabase.from("question_options").delete().eq("question_id", id),
    supabase.from("question_answers").delete().eq("question_id", id),
  ]);

  const { error } = await supabase.from("questions").delete().eq("id", id);
  if (error) throw formatDbError(error);

  await logAdminActivity(supabase, admin, {
    action: "deleted",
    entity_type: "question",
    entity_id: id,
    entity_title: existing
      ? `Q${existing.question_number}: ${existing.question_en.slice(0, 50)}`
      : id,
  });
}
