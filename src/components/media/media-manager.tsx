"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  Copy,
  Image as ImageIcon,
  Loader2,
  Trash2,
  Upload,
} from "lucide-react";
import { toast } from "sonner";
import type { MediaBucket, MediaFileItem } from "@/services/media-service";
import { deleteMediaAction } from "@/app/actions/content-actions";
import { createClient } from "@/lib/supabase/client";
import {
  ALLOWED_IMAGE_TYPES,
  MAX_IMAGE_SIZE_BYTES,
} from "@/lib/utils/constants";
import { formatBytes, formatDate } from "@/lib/utils/cn";
import { Button } from "@/components/ui/button";
import { Badge, Card, CardContent } from "@/components/ui/card";
import { EmptyState, PageHeader } from "@/components/ui/data-display";
import { ConfirmDialog } from "@/components/ui/overlays";

export function MediaManager({
  activeBucket,
  files,
  warning,
}: {
  activeBucket: MediaBucket;
  files: MediaFileItem[];
  warning?: string;
}) {
  const router = useRouter();
  const inputRef = React.useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = React.useState(false);
  const [deleting, setDeleting] = React.useState<MediaFileItem | null>(null);
  const [deleteLoading, setDeleteLoading] = React.useState(false);

  const handleUpload = async (file: File) => {
    if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
      toast.error("Unsupported image type. Use JPG, PNG, WebP, GIF, or SVG.");
      return;
    }
    if (file.size > MAX_IMAGE_SIZE_BYTES) {
      toast.error(`Image exceeds ${formatBytes(MAX_IMAGE_SIZE_BYTES)} maximum.`);
      return;
    }

    setUploading(true);
    try {
      const supabase = createClient();
      const ext = file.name.split(".").pop()?.toLowerCase() || "png";
      const fileName = `${Date.now()}-${Math.random().toString(36).slice(2, 10)}.${ext}`;
      const { error } = await supabase.storage
        .from(activeBucket)
        .upload(fileName, file, {
          cacheControl: "3600",
          upsert: false,
          contentType: file.type,
        });
      if (error) throw error;
      toast.success(`Uploaded to ${activeBucket}.`);
      router.refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Upload failed.");
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  const handleDelete = async () => {
    if (!deleting) return;
    setDeleteLoading(true);
    const res = await deleteMediaAction(activeBucket, deleting.path);
    setDeleteLoading(false);
    if (!res.success) {
      toast.error(res.error ?? "Failed to delete file.");
      return;
    }
    toast.success("Image deleted from Storage.");
    setDeleting(null);
    router.refresh();
  };

  const copyPath = async (value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      toast.success("Copied to clipboard.");
    } catch {
      toast.error("Could not copy automatically.");
    }
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title="Media Library"
        description="Manage uploaded images inside Supabase Storage buckets (question-images and note-images)."
        actions={
          <>
            <input
              ref={inputRef}
              type="file"
              accept={ALLOWED_IMAGE_TYPES.join(",")}
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) void handleUpload(f);
              }}
            />
            <Button
              disabled={uploading}
              onClick={() => inputRef.current?.click()}
            >
              {uploading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Upload className="h-4 w-4" />
              )}
              Upload to {activeBucket}
            </Button>
          </>
        }
      />

      {/* Bucket Switcher Tabs */}
      <div className="inline-flex rounded-lg border border-border bg-white p-1">
        {(["question-images", "note-images"] as MediaBucket[]).map((bucket) => (
          <button
            key={bucket}
            type="button"
            onClick={() => router.push(`/dashboard/media?bucket=${bucket}`)}
            className={`rounded-md px-3.5 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
              activeBucket === bucket
                ? "bg-primary text-white shadow-xs"
                : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
            }`}
          >
            {bucket}
          </button>
        ))}
      </div>

      {warning && (
        <div className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50/70 px-4 py-3 text-xs text-amber-900">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{warning}</span>
        </div>
      )}

      {files.length === 0 ? (
        <EmptyState
          icon={<ImageIcon className="h-5 w-5" />}
          title={`No images in ${activeBucket}`}
          description="Upload diagrams, charts, or study note illustrations to store them in Supabase Storage."
          action={
            <Button size="sm" onClick={() => inputRef.current?.click()}>
              <Upload className="h-4 w-4" />
              Upload Image
            </Button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {files.map((file) => (
            <Card key={file.path} className="overflow-hidden">
              <div className="relative flex h-40 items-center justify-center border-b border-border bg-slate-50 p-2">
                {file.url ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={file.url}
                    alt={file.name}
                    className="max-h-full max-w-full rounded object-contain"
                  />
                ) : (
                  <ImageIcon className="h-8 w-8 text-slate-300" />
                )}
                <div className="absolute right-2 top-2">
                  <Badge variant={file.isReferenced ? "success" : "secondary"}>
                    {file.isReferenced ? "In use" : "Unused"}
                  </Badge>
                </div>
              </div>
              <CardContent className="space-y-2.5 p-3.5">
                <div>
                  <p className="truncate text-xs font-semibold text-slate-900" title={file.name}>
                    {file.name}
                  </p>
                  <p className="mt-0.5 text-[11px] text-slate-500">
                    {formatBytes(file.size)} · {formatDate(file.createdAt)}
                  </p>
                </div>
                <div className="flex items-center justify-between gap-2 pt-1">
                  <Button
                    variant="outline"
                    size="sm"
                    className="flex-1 text-xs"
                    onClick={() => void copyPath(file.url || file.path)}
                  >
                    <Copy className="h-3.5 w-3.5" />
                    Copy URL
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    title="Delete image"
                    onClick={() => setDeleting(file)}
                  >
                    <Trash2 className="h-4 w-4 text-red-500" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleting)}
        onOpenChange={(o) => !o && setDeleting(null)}
        title={`Delete "${deleting?.name}"?`}
        description={
          deleting?.isReferenced
            ? "Warning: This image appears to be referenced by an existing question or note. Deleting it will break the image in the mobile app."
            : "This image is not referenced by any question or note and will be permanently removed from Supabase Storage."
        }
        confirmLabel="Delete Image"
        destructive
        loading={deleteLoading}
        onConfirm={handleDelete}
      />
    </div>
  );
}
