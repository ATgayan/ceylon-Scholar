import "server-only";

import { logAdminActivity, requireAdminAction } from "@/lib/supabase/auth";
import { getPublicStorageUrl } from "@/lib/utils/cn";

export type MediaBucket = "question-images" | "note-images";

export interface MediaFileItem {
  name: string;
  path: string;
  bucket: MediaBucket;
  url: string | null;
  size: number;
  mimeType: string | null;
  createdAt: string | null;
  updatedAt: string | null;
  isReferenced: boolean;
}

export async function listMediaFiles(bucket: MediaBucket): Promise<{
  files: MediaFileItem[];
  warning?: string;
}> {
  const { supabase } = await requireAdminAction();
  const { data, error } = await supabase.storage.from(bucket).list("", {
    limit: 200,
    sortBy: { column: "created_at", order: "desc" },
  });

  if (error) {
    return {
      files: [],
      warning:
        error.message.toLowerCase().includes("not found") ||
        error.message.toLowerCase().includes("bucket")
          ? `Bucket "${bucket}" does not exist yet. Run supabase/migrations/002_storage_buckets.sql in Supabase.`
          : error.message,
    };
  }

  // Check which files are referenced by questions or notes
  const referencedPaths = new Set<string>();
  if (bucket === "question-images") {
    const { data: qRows } = await supabase
      .from("questions")
      .select("image_path")
      .not("image_path", "is", null);
    (qRows ?? []).forEach((q) => {
      if (q.image_path) referencedPaths.add(q.image_path);
    });
  } else {
    const { data: nRows } = await supabase.from("notes").select("content").limit(500);
    (nRows ?? []).forEach((n) => {
      (data ?? []).forEach((f) => {
        if (n.content && n.content.includes(f.name)) {
          referencedPaths.add(f.name);
        }
      });
    });
  }

  const files: MediaFileItem[] = (data ?? [])
    .filter((item) => item.name !== ".emptyFolderPlaceholder" && item.id !== null)
    .map((item) => {
      const metadata = (item.metadata ?? {}) as {
        size?: number;
        mimetype?: string;
      };
      return {
        name: item.name,
        path: item.name,
        bucket,
        url: getPublicStorageUrl(bucket, item.name),
        size: Number(metadata.size ?? 0),
        mimeType: metadata.mimetype ?? null,
        createdAt: item.created_at ?? null,
        updatedAt: item.updated_at ?? null,
        isReferenced:
          referencedPaths.has(item.name) ||
          Array.from(referencedPaths).some((p) => p.includes(item.name)),
      };
    });

  return { files };
}

export async function deleteMediaFile(
  bucket: MediaBucket,
  path: string
): Promise<void> {
  const { supabase, admin } = await requireAdminAction();
  const { error } = await supabase.storage.from(bucket).remove([path]);
  if (error) throw error;

  await logAdminActivity(supabase, admin, {
    action: "deleted",
    entity_type: "media",
    entity_id: path,
    entity_title: `${bucket}/${path}`,
  });
}
