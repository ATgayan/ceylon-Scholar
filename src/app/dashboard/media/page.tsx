import { Suspense } from "react";
import { getAuthState } from "@/lib/supabase/auth";
import { listMediaFiles, type MediaBucket } from "@/services/media-service";
import { MediaManager } from "@/components/media/media-manager";
import { Skeleton } from "@/components/ui/card";

export const metadata = {
  title: "Media Library",
};

async function MediaContent({
  searchParams,
}: {
  searchParams: Promise<{ bucket?: string }>;
}) {
  const auth = await getAuthState();
  if (!auth.isConfigured || !auth.admin) return null;

  const params = await searchParams;
  const activeBucket: MediaBucket =
    params.bucket === "note-images" ? "note-images" : "question-images";
  const { files, warning } = await listMediaFiles(activeBucket);

  return (
    <MediaManager activeBucket={activeBucket} files={files} warning={warning} />
  );
}

export default function MediaPage({
  searchParams,
}: {
  searchParams: Promise<{ bucket?: string }>;
}) {
  return (
    <Suspense fallback={<Skeleton className="h-[500px] w-full rounded-xl" />}>
      <MediaContent searchParams={searchParams} />
    </Suspense>
  );
}
