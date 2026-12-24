import "server-only";

import { cache } from "react";
import { io } from "next/cache";
import { redirect } from "next/navigation";
import { createServerSupabaseClient } from "./server";
import { getSupabaseConfig } from "./config";
import type { AdminRole } from "@/types/database.types";

export interface VerifiedAdmin {
  id: string;
  email: string;
  role: AdminRole;
  displayName: string;
}

export interface AuthState {
  isConfigured: boolean;
  user: { id: string; email: string } | null;
  admin: VerifiedAdmin | null;
  error?: string;
}

/**
 * Resolves the currently authenticated user AND verifies membership in
 * `public.admin_users`. Never trusts client-provided claims or `profiles`.
 */
export const getAuthState = cache(async (): Promise<AuthState> => {
  await io();

  const { isConfigured } = getSupabaseConfig();
  if (!isConfigured) {
    return { isConfigured: false, user: null, admin: null };
  }

  try {
    const supabase = await createServerSupabaseClient();
    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser();

    if (userError || !user) {
      return { isConfigured: true, user: null, admin: null };
    }

    const { data: adminRecord, error: adminError } = await supabase
      .from("admin_users")
      .select("user_id, role, display_name")
      .eq("user_id", user.id)
      .maybeSingle();

    if (adminError) {
      return {
        isConfigured: true,
        user: { id: user.id, email: user.email ?? "" },
        admin: null,
        error:
          adminError.code === "42P01"
            ? "The admin_users table has not been created yet. Run supabase/migrations/001_admin_security_and_rls.sql in Supabase."
            : adminError.message,
      };
    }

    if (!adminRecord) {
      return {
        isConfigured: true,
        user: { id: user.id, email: user.email ?? "" },
        admin: null,
      };
    }

    return {
      isConfigured: true,
      user: { id: user.id, email: user.email ?? "" },
      admin: {
        id: user.id,
        email: user.email ?? "",
        role: adminRecord.role as AdminRole,
        displayName:
          adminRecord.display_name || user.email?.split("@")[0] || "Admin",
      },
    };
  } catch (err) {
    return {
      isConfigured: true,
      user: null,
      admin: null,
      error: err instanceof Error ? err.message : "Authentication check failed.",
    };
  }
});

/**
 * Use inside Server Components to ensure an authenticated, verified admin.
 */
export async function requireAdminPage(): Promise<AuthState & { admin: VerifiedAdmin | null }> {
  const state = await getAuthState();
  if (!state.isConfigured) {
    return state;
  }
  if (!state.user) {
    redirect("/login");
  }
  return state;
}

/**
 * Use inside EVERY Server Action and API Route Handler before mutating or
 * reading protected admin data.
 */
export async function requireAdminAction(): Promise<{
  supabase: Awaited<ReturnType<typeof createServerSupabaseClient>>;
  admin: VerifiedAdmin;
}> {
  const { isConfigured } = getSupabaseConfig();
  if (!isConfigured) {
    throw new Error("Supabase environment variables are not configured.");
  }

  const supabase = await createServerSupabaseClient();
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) {
    throw new Error("Authentication required. Please sign in again.");
  }

  const { data: adminRecord, error: adminError } = await supabase
    .from("admin_users")
    .select("user_id, role, display_name")
    .eq("user_id", user.id)
    .maybeSingle();

  if (adminError) {
    throw new Error(
      adminError.code === "42P01"
        ? "Missing admin_users table. Run supabase/migrations/001_admin_security_and_rls.sql first."
        : `Authorization check failed: ${adminError.message}`
    );
  }

  if (!adminRecord) {
    throw new Error(
      "Forbidden: Your account does not have administrator privileges."
    );
  }

  return {
    supabase,
    admin: {
      id: user.id,
      email: user.email ?? "",
      role: adminRecord.role as AdminRole,
      displayName:
        adminRecord.display_name || user.email?.split("@")[0] || "Admin",
    },
  };
}

/**
 * Log an admin activity event safely without breaking primary mutations.
 */
export async function logAdminActivity(
  supabase: Awaited<ReturnType<typeof createServerSupabaseClient>>,
  admin: VerifiedAdmin,
  payload: {
    action: "created" | "updated" | "deleted" | "published" | "unpublished" | "duplicated" | "uploaded";
    entity_type: "subject" | "paper" | "question" | "note" | "media" | "admin";
    entity_id?: string | null;
    entity_title: string;
    metadata?: Record<string, unknown>;
  }
) {
  try {
    await supabase.from("activity_logs").insert({
      admin_id: admin.id,
      admin_email: admin.email,
      action: payload.action,
      entity_type: payload.entity_type,
      entity_id: payload.entity_id ?? null,
      entity_title: payload.entity_title,
      metadata: payload.metadata ?? {},
    });
  } catch {
    // Non-fatal: table may not exist prior to running migration 001.
  }
}
