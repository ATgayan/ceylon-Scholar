"use server";

import { revalidatePath } from "next/cache";
import {
  createSubject,
  deleteSubject,
  updateSubject,
} from "@/services/subject-service";
import {
  createPaper,
  deletePaper,
  duplicatePaper,
  togglePaperPublish,
  updatePaper,
} from "@/services/paper-service";
import {
  deleteQuestion,
  duplicateQuestion,
  reorderQuestions,
  saveBulkQuestionsWithRelations,
  saveQuestionWithRelations,
  type QuestionFull,
} from "@/services/question-service";
import {
  createNote,
  deleteNote,
  toggleNotePublish,
  updateNote,
} from "@/services/note-service";
import {
  deleteMediaFile,
  type MediaBucket,
} from "@/services/media-service";
import {
  bulkQuestionsSchema,
  noteSchema,
  paperSchema,
  questionSchema,
  subjectSchema,
  type BulkQuestionsInput,
  type NoteInput,
  type PaperInput,
  type QuestionInput,
  type SubjectInput,
} from "@/lib/validations/schemas";
import { getReadableError } from "@/lib/utils/cn";
import type { ActionResult, Note, QuestionSet, Subject } from "@/types/database.types";

// ── Subjects ────────────────────────────────────────────────────────────────
export async function saveSubjectAction(
  input: SubjectInput,
  id?: string
): Promise<ActionResult<Subject>> {
  const parsed = subjectSchema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message ?? "Please check the form fields.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }
  try {
    const result = id
      ? await updateSubject(id, parsed.data)
      : await createSubject(parsed.data);
    revalidatePath("/dashboard/subjects");
    revalidatePath("/dashboard");
    return { success: true, data: result };
  } catch (err) {
    return { success: false, error: getReadableError(err) };
  }
}

export async function deleteSubjectAction(id: string): Promise<ActionResult> {
  try {
    await deleteSubject(id);
    revalidatePath("/dashboard/subjects");
    revalidatePath("/dashboard");
    return { success: true };
  } catch (err) {
    return { success: false, error: getReadableError(err) };
  }
}

// ── Papers (Past & Model) ───────────────────────────────────────────────────
export async function savePaperAction(
  input: PaperInput,
  id?: string
): Promise<ActionResult<QuestionSet>> {
  const parsed = paperSchema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message ?? "Please check the form fields.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }
  try {
    const result = id
      ? await updatePaper(id, parsed.data)
      : await createPaper(parsed.data);
    revalidatePath("/dashboard/past-papers");
    revalidatePath("/dashboard/model-papers");
    revalidatePath("/dashboard");
    return { success: true, data: result };
  } catch (err) {
    return { success: false, error: getReadableError(err) };
  }
}

export async function togglePaperPublishAction(
  id: string,
  isPublished: boolean
): Promise<ActionResult<QuestionSet>> {
  try {
    const result = await togglePaperPublish(id, isPublished);
    revalidatePath("/dashboard/past-papers");
    revalidatePath("/dashboard/model-papers");
    revalidatePath("/dashboard");
    return { success: true, data: result };
  } catch (err) {
    return { success: false, error: getReadableError(err) };
  }
}

export async function duplicatePaperAction(
  id: string
): Promise<ActionResult<QuestionSet>> {
  try {
    const result = await duplicatePaper(id);
    revalidatePath("/dashboard/past-papers");
    revalidatePath("/dashboard/model-papers");
    revalidatePath("/dashboard");
    return { success: true, data: result };
  } catch (err) {
    return { success: false, error: getReadableError(err) };
  }
}

export async function deletePaperAction(id: string): Promise<ActionResult> {
  try {
    await deletePaper(id);
    revalidatePath("/dashboard/past-papers");
    revalidatePath("/dashboard/model-papers");
    revalidatePath("/dashboard/questions");
    revalidatePath("/dashboard");
    return { success: true };
  } catch (err) {
    return { success: false, error: getReadableError(err) };
  }
}

// ── Questions ───────────────────────────────────────────────────────────────
export async function saveQuestionAction(
  input: QuestionInput
): Promise<ActionResult<QuestionFull>> {
  const parsed = questionSchema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message ?? "Please check question fields.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }
  try {
    const result = await saveQuestionWithRelations(parsed.data);
    revalidatePath("/dashboard/questions");
    revalidatePath("/dashboard/past-papers");
    revalidatePath("/dashboard/model-papers");
    revalidatePath("/dashboard");
    return { success: true, data: result };
  } catch (err) {
    return { success: false, error: getReadableError(err) };
  }
}

export async function saveBulkQuestionsAction(
  input: BulkQuestionsInput
): Promise<ActionResult<QuestionFull[]>> {
  const parsed = bulkQuestionsSchema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message ?? "Please check your JSON questions.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }
  try {
    const result = await saveBulkQuestionsWithRelations(
      parsed.data.question_set_id,
      parsed.data.questions
    );
    revalidatePath("/dashboard/questions");
    revalidatePath("/dashboard/past-papers");
    revalidatePath("/dashboard/model-papers");
    revalidatePath("/dashboard");
    return { success: true, data: result };
  } catch (err) {
    return { success: false, error: getReadableError(err) };
  }
}

export async function duplicateQuestionAction(
  id: string
): Promise<ActionResult<QuestionFull>> {
  try {
    const result = await duplicateQuestion(id);
    revalidatePath("/dashboard/questions");
    revalidatePath("/dashboard");
    return { success: true, data: result };
  } catch (err) {
    return { success: false, error: getReadableError(err) };
  }
}

export async function reorderQuestionsAction(
  questionSetId: string,
  orderedIds: string[]
): Promise<ActionResult> {
  try {
    await reorderQuestions(questionSetId, orderedIds);
    revalidatePath("/dashboard/questions");
    return { success: true };
  } catch (err) {
    return { success: false, error: getReadableError(err) };
  }
}

export async function deleteQuestionAction(id: string): Promise<ActionResult> {
  try {
    await deleteQuestion(id);
    revalidatePath("/dashboard/questions");
    revalidatePath("/dashboard/past-papers");
    revalidatePath("/dashboard/model-papers");
    revalidatePath("/dashboard");
    return { success: true };
  } catch (err) {
    return { success: false, error: getReadableError(err) };
  }
}

// ── Notes ───────────────────────────────────────────────────────────────────
export async function saveNoteAction(
  input: NoteInput,
  id?: string
): Promise<ActionResult<Note>> {
  const parsed = noteSchema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message ?? "Please check note fields.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }
  try {
    const result = id
      ? await updateNote(id, parsed.data)
      : await createNote(parsed.data);
    revalidatePath("/dashboard/notes");
    revalidatePath("/dashboard");
    return { success: true, data: result };
  } catch (err) {
    return { success: false, error: getReadableError(err) };
  }
}

export async function toggleNotePublishAction(
  id: string,
  isPublished: boolean
): Promise<ActionResult<Note>> {
  try {
    const result = await toggleNotePublish(id, isPublished);
    revalidatePath("/dashboard/notes");
    revalidatePath("/dashboard");
    return { success: true, data: result };
  } catch (err) {
    return { success: false, error: getReadableError(err) };
  }
}

export async function deleteNoteAction(id: string): Promise<ActionResult> {
  try {
    await deleteNote(id);
    revalidatePath("/dashboard/notes");
    revalidatePath("/dashboard");
    return { success: true };
  } catch (err) {
    return { success: false, error: getReadableError(err) };
  }
}

// ── Media ───────────────────────────────────────────────────────────────────
export async function deleteMediaAction(
  bucket: MediaBucket,
  path: string
): Promise<ActionResult> {
  try {
    await deleteMediaFile(bucket, path);
    revalidatePath("/dashboard/media");
    return { success: true };
  } catch (err) {
    return { success: false, error: getReadableError(err) };
  }
}
