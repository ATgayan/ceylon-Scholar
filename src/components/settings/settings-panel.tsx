"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { CheckCircle2, Database, Loader2, Save, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import {
  adminProfileUpdateSchema,
  type AdminProfileUpdateInput,
} from "@/lib/validations/schemas";
import { updateAdminDisplayNameAction } from "@/app/actions/auth-actions";
import { Button } from "@/components/ui/button";
import {
  Badge,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input, Label } from "@/components/ui/input";
import { PageHeader } from "@/components/ui/data-display";

export function SettingsPanel({
  admin,
  supabaseUrlHost,
}: {
  admin: { id: string; email: string; role: string; displayName: string };
  supabaseUrlHost: string;
}) {
  const router = useRouter();
  const form = useForm<AdminProfileUpdateInput>({
    resolver: zodResolver(adminProfileUpdateSchema),
    defaultValues: { display_name: admin.displayName },
  });

  const onSave = async (values: AdminProfileUpdateInput) => {
    const res = await updateAdminDisplayNameAction(values);
    if (!res.success) {
      toast.error(res.error ?? "Failed to update display name.");
      return;
    }
    toast.success("Display name updated.");
    router.refresh();
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Settings"
        description="Manage your administrator profile and verify system security configuration."
      />

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Administrator Profile</CardTitle>
            <CardDescription>
              Your verified record in <code className="text-xs">public.admin_users</code>
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <form onSubmit={form.handleSubmit(onSave)} className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="admin_email">Email</Label>
                <Input id="admin_email" value={admin.email} disabled />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="admin_role">Assigned Role</Label>
                <div>
                  <Badge variant="success" className="gap-1.5">
                    <ShieldCheck className="h-3.5 w-3.5" />
                    {admin.role === "super_admin" ? "Super Admin" : "Editor"}
                  </Badge>
                </div>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="display_name">Display Name</Label>
                <Input id="display_name" {...form.register("display_name")} />
                {form.formState.errors.display_name && (
                  <p className="text-xs text-red-600">
                    {form.formState.errors.display_name.message}
                  </p>
                )}
              </div>

              <Button type="submit" disabled={form.formState.isSubmitting}>
                {form.formState.isSubmitting ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Save className="h-4 w-4" />
                )}
                Save Profile
              </Button>
            </form>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Database className="h-4 w-4 text-primary" />
              Supabase Integration &amp; Security
            </CardTitle>
            <CardDescription>
              Live database shared with the Ceylon Scholar Flutter app
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 text-xs">
            <div className="flex items-center justify-between rounded-lg bg-slate-50 px-3.5 py-2.5">
              <span className="text-slate-600">Supabase Endpoint</span>
              <span className="font-mono font-medium text-slate-900">
                {supabaseUrlHost}
              </span>
            </div>
            <div className="flex items-center justify-between rounded-lg bg-slate-50 px-3.5 py-2.5">
              <span className="text-slate-600">Service Role Key in Browser</span>
              <Badge variant="success">Never Exposed</Badge>
            </div>
            <div className="flex items-center justify-between rounded-lg bg-slate-50 px-3.5 py-2.5">
              <span className="text-slate-600">Server-Side Role Check</span>
              <Badge variant="success">Enforced</Badge>
            </div>
            <div className="rounded-lg border border-emerald-200/80 bg-emerald-50/40 p-3.5 text-slate-700">
              <p className="mb-1.5 flex items-center gap-1.5 font-semibold text-emerald-900">
                <CheckCircle2 className="h-3.5 w-3.5" />
                Required SQL Migrations
              </p>
              <ul className="list-disc space-y-1 pl-4">
                <li><code>supabase/migrations/001_admin_security_and_rls.sql</code></li>
                <li><code>supabase/migrations/002_storage_buckets.sql</code></li>
                <li><code>supabase/migrations/003_schema_reference_and_indexes.sql</code></li>
              </ul>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
