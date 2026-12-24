import { Suspense } from "react";
import { getAuthState } from "@/lib/supabase/auth";
import { getAllPapersSimple } from "@/services/paper-service";
import { getAllSubjectsSimple } from "@/services/subject-service";
import { listQuestionsForPaper } from "@/services/question-service";
import { QuestionWorkspace } from "@/components/editors/question-editor";
import { Skeleton } from "@/components/ui/card";

export const metadata = {
  title: "Question Editor",
};

async function QuestionsContent({
  searchParams,
}: {
  searchParams: Promise<{ paperId?: string }>;
}) {
  const auth = await getAuthState();
  if (!auth.isConfigured || !auth.admin) return null;

  const params = await searchParams;
  const [papers, subjects] = await Promise.all([
    getAllPapersSimple(),
    getAllSubjectsSimple(),
  ]);

  const selectedPaperId = params.paperId || papers[0]?.id || "";
  const questions = selectedPaperId
    ? await listQuestionsForPaper(selectedPaperId)
    : [];

  return (
    <QuestionWorkspace
      key={selectedPaperId}
      papers={papers}
      subjects={subjects}
      selectedPaperId={selectedPaperId}
      initialQuestions={questions}
    />
  );
}

export default function QuestionsPage({
  searchParams,
}: {
  searchParams: Promise<{ paperId?: string }>;
}) {
  return (
    <Suspense fallback={<Skeleton className="h-[600px] w-full rounded-xl" />}>
      <QuestionsContent searchParams={searchParams} />
    </Suspense>
  );
}
