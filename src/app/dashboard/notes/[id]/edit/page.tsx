import { Suspense } from "react";
import { notFound } from "next/navigation";
import { getAuthState } from "@/lib/supabase/auth";
import { getNoteById } from "@/services/note-service";
import { getAllSubjectsSimple } from "@/services/subject-service";
import { NoteForm } from "@/components/notes/note-form";
import { Skeleton } from "@/components/ui/card";

export const metadata = {
  title: "Edit Note",
};

async function EditNoteContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const auth = await getAuthState();
  if (!auth.isConfigured || !auth.admin) return null;

  const { id } = await params;
  const [note, subjects] = await Promise.all([
    getNoteById(id),
    getAllSubjectsSimple(),
  ]);

  if (!note) notFound();
  return <NoteForm note={note} subjects={subjects} />;
}

export default function EditNotePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense fallback={<Skeleton className="h-[540px] w-full rounded-xl" />}>
      <EditNoteContent params={params} />
    </Suspense>
  );
}
