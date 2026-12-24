"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { getSupabaseConfig } from "@/lib/supabase/config";
import { requireAdminAction } from "@/lib/supabase/auth";
import { adminProfileUpdateSchema, loginSchema } from "@/lib/validations/schemas";
import { getReadableError } from "@/lib/utils/cn";
import type { ActionResult } from "@/types/database.types";

export async function signInAction(input: {
  email: string;
  password: string;
}): Promise<ActionResult<{ redirectTo: string }>> {
  const { isConfigured } = getSupabaseConfig();
  if (!isConfigured) {
    return {
      success: false,
      error:
        "Supabase is not configured. Copy .env.example to .env.local and add your project URL and anon key.",
    };
  }

  const parsed = loginSchema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message ?? "Invalid login credentials.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  try {
    const supabase = await createServerSupabaseClient();
    const { data, error } = await supabase.auth.signInWithPassword({
      email: parsed.data.email,
      password: parsed.data.password,
    });

    if (error || !data.user) {
      return {
        success: false,
        error:
          error?.message === "Invalid login credentials"
            ? "Invalid email or password. Please check your credentials and try again."
            : error?.message ?? "Unable to sign in.",
      };
    }

    // Verify admin membership immediately so student accounts cannot access the dashboard
    const { data: adminRecord, error: adminErr } = await supabase
      .from("admin_users")
      .select("user_id, role")
      .eq("user_id", data.user.id)
      .maybeSingle();

    if (adminErr) {
      await supabase.auth.signOut();
      return {
        success: false,
        error:
          adminErr.code === "42P01"
            ? "The admin_users table is missing. Run supabase/migrations/001_admin_security_and_rls.sql in your Supabase SQL Editor."
            : `Admin verification error: ${adminErr.message}`,
      };
    }

    if (!adminRecord) {
      await supabase.auth.signOut();
      return {
        success: false,
        error:
          "Access denied. This account is not registered as a Ceylon Scholar administrator.",
      };
    }

    revalidatePath("/dashboard");
    return { success: true, data: { redirectTo: "/dashboard" } };
  } catch (err) {
    return { success: false, error: getReadableError(err) };
  }
}

export async function signOutAction() {
  const { isConfigured } = getSupabaseConfig();
  if (isConfigured) {
    try {
      const supabase = await createServerSupabaseClient();
      await supabase.auth.signOut();
    } catch {
      // Proceed to login even if remote sign-out fails
    }
  }
  revalidatePath("/");
  redirect("/login");
}

export async function updateAdminDisplayNameAction(input: {
  display_name: string;
}): Promise<ActionResult> {
  const parsed = adminProfileUpdateSchema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message ?? "Invalid display name.",
    };
  }

  try {
    const { supabase, admin } = await requireAdminAction();
    const { error } = await supabase
      .from("admin_users")
      .update({ display_name: parsed.data.display_name })
      .eq("user_id", admin.id);

    if (error) throw error;
    revalidatePath("/dashboard");
    revalidatePath("/dashboard/settings");
    return { success: true };
  } catch (err) {
    return { success: false, error: getReadableError(err) };
  }
}
