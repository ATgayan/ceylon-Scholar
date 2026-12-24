import { Suspense } from "react";
import { getAuthState } from "@/lib/supabase/auth";
import { getAllSubjectsSimple } from "@/services/subject-service";
import { NoteForm } from "@/components/notes/note-form";
import { Skeleton } from "@/components/ui/card";

export const metadata = {
  title: "Create Note",
};

async function NewNoteContent() {
  const auth = await getAuthState();
  if (!auth.isConfigured || !auth.admin) return null;
  const subjects = await getAllSubjectsSimple();
  return <NoteForm subjects={subjects} />;
}

export default function NewNotePage() {
  return (
    <Suspense fallback={<Skeleton className="h-[540px] w-full rounded-xl" />}>
      <NewNoteContent />
    </Suspense>
  );
}
