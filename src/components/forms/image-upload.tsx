"use client";

import * as React from "react";
import { ImagePlus, Loader2, RefreshCw, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { createClient } from "@/lib/supabase/client";
import {
  ALLOWED_IMAGE_TYPES,
  MAX_IMAGE_SIZE_BYTES,
} from "@/lib/utils/constants";
import { formatBytes, getPublicStorageUrl } from "@/lib/utils/cn";
import { Button } from "@/components/ui/button";

export function ImageUpload({
  bucket,
  value,
  onChange,
  label = "Image Attachment",
  disabled = false,
}: {
  bucket: "question-images" | "note-images";
  value: string | null | undefined;
  onChange: (path: string | null, publicUrl?: string | null) => void;
  label?: string;
  disabled?: boolean;
}) {
  const inputRef = React.useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = React.useState(false);
  const [progress, setProgress] = React.useState(0);

  const previewUrl = getPublicStorageUrl(bucket, value);

  const handleFile = async (file: File) => {
    if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
      toast.error("Unsupported file type. Upload JPG, PNG, WebP, GIF, or SVG.");
      return;
    }
    if (file.size > MAX_IMAGE_SIZE_BYTES) {
      toast.error(
        `File is too large (${formatBytes(file.size)}). Maximum allowed size is ${formatBytes(MAX_IMAGE_SIZE_BYTES)}.`
      );
      return;
    }

    setUploading(true);
    setProgress(20);

    try {
      const supabase = createClient();
      const ext = file.name.split(".").pop()?.toLowerCase() || "png";
      const safeName = `${Date.now()}-${Math.random().toString(36).slice(2, 10)}.${ext}`;

      const timer = setInterval(() => {
        setProgress((prev) => (prev < 85 ? prev + 15 : prev));
      }, 150);

      const { data, error } = await supabase.storage
        .from(bucket)
        .upload(safeName, file, {
          cacheControl: "3600",
          upsert: false,
          contentType: file.type,
        });

      clearInterval(timer);

      if (error) {
        throw error;
      }

      setProgress(100);
      const url = getPublicStorageUrl(bucket, data.path);
      onChange(data.path, url);
      toast.success("Image uploaded to Supabase Storage.");
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Failed to upload image.";
      toast.error(
        message.toLowerCase().includes("bucket")
          ? `Storage bucket "${bucket}" is missing. Run supabase/migrations/002_storage_buckets.sql first.`
          : message
      );
    } finally {
      setTimeout(() => {
        setUploading(false);
        setProgress(0);
      }, 250);
    }
  };

  const handleRemove = () => {
    onChange(null, null);
    if (inputRef.current) inputRef.current.value = "";
  };

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium text-slate-700">{label}</span>
        {value && (
          <span className="max-w-[200px] truncate text-[11px] text-slate-400">
            {value}
          </span>
        )}
      </div>

      <input
        ref={inputRef}
        type="file"
        accept={ALLOWED_IMAGE_TYPES.join(",")}
        className="hidden"
        disabled={disabled || uploading}
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) void handleFile(file);
        }}
      />

      {previewUrl ? (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-slate-50 p-3">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={previewUrl}
            alt="Uploaded preview"
            className="mx-auto max-h-56 rounded-lg border border-slate-200 bg-white object-contain"
          />
          <div className="mt-3 flex flex-wrap items-center justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={disabled || uploading}
              onClick={() => inputRef.current?.click()}
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Replace
            </Button>
            <Button
              type="button"
              variant="destructive"
              size="sm"
              disabled={disabled || uploading}
              onClick={handleRemove}
            >
              <Trash2 className="h-3.5 w-3.5" />
              Remove
            </Button>
          </div>
        </div>
      ) : (
        <button
          type="button"
          disabled={disabled || uploading}
          onClick={() => inputRef.current?.click()}
          className="flex w-full flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-slate-50/70 px-4 py-6 text-center transition-colors hover:border-primary hover:bg-emerald-50/40 disabled:opacity-60 cursor-pointer"
        >
          {uploading ? (
            <Loader2 className="mb-2 h-6 w-6 animate-spin text-primary" />
          ) : (
            <ImagePlus className="mb-2 h-6 w-6 text-slate-400" />
          )}
          <span className="text-xs font-medium text-slate-700">
            {uploading ? `Uploading... ${progress}%` : "Click to upload image"}
          </span>
          <span className="mt-1 text-[11px] text-slate-400">
            PNG, JPG, WebP, GIF or SVG up to 5 MB
          </span>
          {uploading && (
            <div className="mt-3 h-1.5 w-40 overflow-hidden rounded-full bg-slate-200">
              <div
                className="h-full rounded-full bg-primary transition-all"
                style={{ width: `${progress}%` }}
              />
            </div>
          )}
        </button>
      )}
    </div>
  );
}
