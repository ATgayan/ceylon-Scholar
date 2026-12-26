"use server";

import { z } from "zod";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { getSupabaseConfig } from "@/lib/supabase/config";
import type { ActionResult } from "@/types/database.types";

const supportRequestSchema = z.object({
  request_type: z.enum(["delete_account", "delete_data", "support"]),
  email: z.string().trim().email("Please enter a valid email address."),
  username: z.string().trim().max(80, "Username is too long.").optional().or(z.literal("")),
  data_categories: z.array(z.string()).optional(),
  details: z
    .string()
    .trim()
    .max(2000, "Details must be 2000 characters or fewer.")
    .optional()
    .or(z.literal("")),
});

export type SupportRequestInput = z.infer<typeof supportRequestSchema>;

export async function submitSupportRequestAction(
  input: SupportRequestInput
): Promise<ActionResult<{ referenceId: string }>> {
  const parsed = supportRequestSchema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message ?? "Please check your request details.",
    };
  }

  const { isConfigured } = getSupabaseConfig();
  if (!isConfigured) {
    return {
      success: false,
      error:
        "Service is not connected to Supabase yet. Please email support@ceylonscholar.lk directly.",
    };
  }

  try {
    const supabase = await createServerSupabaseClient();
    const { data, error } = await supabase
      .from("support_requests")
      .insert({
        request_type: parsed.data.request_type,
        email: parsed.data.email,
        username: parsed.data.username || null,
        data_categories: parsed.data.data_categories ?? [],
        details: parsed.data.details || null,
      })
      .select("id")
      .single();

    if (error) {
      if (error.code === "42P01") {
        return {
          success: false,
          error:
            "Request logging table is not initialized yet. Please run migration 004_support_requests.sql or email support@ceylonscholar.lk.",
        };
      }
      throw error;
    }

    return {
      success: true,
      data: { referenceId: data.id },
    };
  } catch (err) {
    return {
      success: false,
      error:
        err instanceof Error
          ? err.message
          : "Unable to submit request right now. Please email support@ceylonscholar.lk.",
    };
  }
}
