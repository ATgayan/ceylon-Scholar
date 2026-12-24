import "server-only";

import { requireAdminAction } from "@/lib/supabase/auth";
import type { ActivityLog, Note, Question } from "@/types/database.types";

export interface DashboardStats {
  totalSubjects: number;
  totalPastPapers: number;
  totalModelPapers: number;
  totalQuestions: number;
  totalNotes: number;
  publishedContent: number;
  draftContent: number;
  registeredStudents: number;
}

export interface SubjectQuestionStat {
  subject: string;
  code: string;
  questions: number;
  papers: number;
  notes: number;
}

export interface DashboardData {
  stats: DashboardStats;
  questionsBySubject: SubjectQuestionStat[];
  paperTypeBreakdown: { name: string; count: number; fill: string }[];
  publishBreakdown: { name: string; count: number; fill: string }[];
  recentQuestions: (Question & { paper_title?: string; subject_code?: string })[];
  recentNotes: Note[];
  recentActivities: ActivityLog[];
  warnings: string[];
}

export async function getDashboardData(): Promise<DashboardData> {
  const { supabase } = await requireAdminAction();
  const warnings: string[] = [];

  const [
    subjectsRes,
    pastPapersRes,
    modelPapersRes,
    questionsRes,
    notesRes,
    publishedPapersRes,
    draftPapersRes,
    publishedNotesRes,
    draftNotesRes,
    studentsRes,
    allSubjectsRes,
    allSetsRes,
    allQuestionSetIdsRes,
    allNoteSubjectIdsRes,
    recentQuestionsRes,
    recentNotesRes,
    activityRes,
  ] = await Promise.all([
    supabase.from("subjects").select("id", { count: "exact", head: true }),
    supabase
      .from("question_sets")
      .select("id", { count: "exact", head: true })
      .eq("set_type", "past"),
    supabase
      .from("question_sets")
      .select("id", { count: "exact", head: true })
      .eq("set_type", "model"),
    supabase.from("questions").select("id", { count: "exact", head: true }),
    supabase.from("notes").select("id", { count: "exact", head: true }),
    supabase
      .from("question_sets")
      .select("id", { count: "exact", head: true })
      .eq("is_published", true),
    supabase
      .from("question_sets")
      .select("id", { count: "exact", head: true })
      .eq("is_published", false),
    supabase
      .from("notes")
      .select("id", { count: "exact", head: true })
      .eq("is_published", true),
    supabase
      .from("notes")
      .select("id", { count: "exact", head: true })
      .eq("is_published", false),
    supabase.from("profiles").select("id", { count: "exact", head: true }),
    supabase.from("subjects").select("id, code, name_en").order("name_en"),
    supabase.from("question_sets").select("id, subject_id, set_type, title_en"),
    supabase.from("questions").select("id, question_set_id").limit(10000),
    supabase.from("notes").select("id, subject_id").limit(5000),
    supabase
      .from("questions")
      .select(
        "id, question_set_id, question_number, order_index, question_text_en, question_text_si, question_type, marks, image_path, created_at, question_sets(id, title_en, set_type, year, subject_id)"
      )
      .order("created_at", { ascending: false })
      .limit(6),
    supabase
      .from("notes")
      .select(
        "id, subject_id, owner_id, title, description, content, is_published, created_at, updated_at, subjects(id, code, name_en, name_si)"
      )
      .order("created_at", { ascending: false })
      .limit(6),
    supabase
      .from("activity_logs")
      .select("id, admin_id, admin_email, action, entity_type, entity_id, entity_title, metadata, created_at")
      .order("created_at", { ascending: false })
      .limit(10),
  ]);

  if (activityRes.error) {
    warnings.push(
      activityRes.error.code === "42P01"
        ? "Activity log table is not yet created. Run supabase/migrations/001_admin_security_and_rls.sql to enable activity tracking."
        : activityRes.error.message
    );
  }

  const totalPastPapers = pastPapersRes.count ?? 0;
  const totalModelPapers = modelPapersRes.count ?? 0;
  const publishedContent =
    (publishedPapersRes.count ?? 0) + (publishedNotesRes.count ?? 0);
  const draftContent = (draftPapersRes.count ?? 0) + (draftNotesRes.count ?? 0);

  // Build subject aggregations
  const subjects = allSubjectsRes.data ?? [];
  const sets = allSetsRes.data ?? [];
  const setToSubject = new Map<string, string>();
  const papersPerSubject = new Map<string, number>();
  const questionsPerSubject = new Map<string, number>();
  const notesPerSubject = new Map<string, number>();
  const subjectCodeMap = new Map<string, string>();

  subjects.forEach((s) => subjectCodeMap.set(s.id, s.code));

  sets.forEach((s) => {
    setToSubject.set(s.id, s.subject_id);
    papersPerSubject.set(
      s.subject_id,
      (papersPerSubject.get(s.subject_id) ?? 0) + 1
    );
  });

  (allQuestionSetIdsRes.data ?? []).forEach((q) => {
    const subjId = setToSubject.get(q.question_set_id);
    if (subjId) {
      questionsPerSubject.set(subjId, (questionsPerSubject.get(subjId) ?? 0) + 1);
    }
  });

  (allNoteSubjectIdsRes.data ?? []).forEach((n) => {
    notesPerSubject.set(n.subject_id, (notesPerSubject.get(n.subject_id) ?? 0) + 1);
  });

  const questionsBySubject: SubjectQuestionStat[] = subjects
    .map((s) => ({
      subject: s.name_en,
      code: s.code,
      questions: questionsPerSubject.get(s.id) ?? 0,
      papers: papersPerSubject.get(s.id) ?? 0,
      notes: notesPerSubject.get(s.id) ?? 0,
    }))
    .sort((a, b) => b.questions - a.questions || b.papers - a.papers);

  const recentQuestions = (recentQuestionsRes.data ?? []).map((q) => {
    const setRel = Array.isArray(q.question_sets)
      ? q.question_sets[0]
      : q.question_sets;
    return {
      ...q,
      question_sets: setRel ?? null,
      paper_title: setRel?.title_en ?? "Untitled Paper",
      subject_code: setRel?.subject_id
        ? subjectCodeMap.get(setRel.subject_id) ?? ""
        : "",
    };
  }) as DashboardData["recentQuestions"];

  const recentNotes = (recentNotesRes.data ?? []).map((n) => ({
    ...n,
    subjects: Array.isArray(n.subjects) ? n.subjects[0] ?? null : n.subjects ?? null,
  })) as Note[];

  return {
    stats: {
      totalSubjects: subjectsRes.count ?? 0,
      totalPastPapers,
      totalModelPapers,
      totalQuestions: questionsRes.count ?? 0,
      totalNotes: notesRes.count ?? 0,
      publishedContent,
      draftContent,
      registeredStudents: studentsRes.count ?? 0,
    },
    questionsBySubject,
    paperTypeBreakdown: [
      { name: "Past Papers", count: totalPastPapers, fill: "#16a34a" },
      { name: "Model Papers", count: totalModelPapers, fill: "#0f766e" },
    ],
    publishBreakdown: [
      { name: "Published", count: publishedContent, fill: "#15803d" },
      { name: "Draft", count: draftContent, fill: "#94a3b8" },
    ],
    recentQuestions,
    recentNotes,
    recentActivities: (activityRes.data ?? []) as ActivityLog[],
    warnings,
  };
}
