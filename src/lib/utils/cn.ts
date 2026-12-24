import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { format, formatDistanceToNow } from "date-fns";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDate(value?: string | null, pattern = "MMM d, yyyy") {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return format(date, pattern);
}

export function formatDateTime(value?: string | null) {
  return formatDate(value, "MMM d, yyyy · h:mm a");
}

export function formatRelativeTime(value?: string | null) {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return formatDistanceToNow(date, { addSuffix: true });
}

export function formatBytes(bytes: number, decimals = 1) {
  if (!Number.isFinite(bytes) || bytes <= 0) return "0 B";
  const k = 1024;
  const dm = decimals < 0 ? 0 : decimals;
  const sizes = ["B", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(dm))} ${sizes[i] ?? "GB"}`;
}

export function getPublicStorageUrl(
  bucket: "question-images" | "note-images",
  path?: string | null
): string | null {
  if (!path) return null;
  if (path.startsWith("http://") || path.startsWith("https://")) {
    return path;
  }
  const baseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  if (!baseUrl) return null;
  const cleaned = path.replace(/^\/+/, "");
  return `${baseUrl}/storage/v1/object/public/${bucket}/${cleaned}`;
}

export function getReadableError(error: unknown): string {
  if (!error) return "An unexpected error occurred.";
  if (typeof error === "string") return error;
  if (typeof error === "object") {
    const err = error as { message?: string; code?: string; details?: string; hint?: string };
    if (err.code === "23505") {
      return "A record with this unique value already exists.";
    }
    if (err.code === "23503") {
      return "Cannot complete this action because related records depend on this item.";
    }
    if (err.code === "42501") {
      return "Permission denied by database security policy (RLS). Verify your admin role in Supabase.";
    }
    if (err.code === "42P01") {
      return "Required database table was not found. Please run the SQL migration files in supabase/migrations/.";
    }
    if (err.code === "PGRST116") {
      return "The requested record was not found.";
    }
    if (err.message) {
      return err.details ? `${err.message} (${err.details})` : err.message;
    }
  }
  return "An unexpected error occurred. Please try again.";
}
