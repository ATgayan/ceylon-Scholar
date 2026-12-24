import { GraduationCap, ShieldCheck } from "lucide-react";
import { getSupabaseConfig } from "@/lib/supabase/config";
import { LoginForm } from "@/components/forms/login-form";
import { Card, CardContent } from "@/components/ui/card";
import { SupabaseSetupNotice } from "@/components/layout/setup-banner";

export const metadata = {
  title: "Admin Sign In",
};

export default function LoginPage() {
  const { isConfigured } = getSupabaseConfig();

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#f4f7f5] px-4 py-10">
      <div className="w-full max-w-md space-y-6">
        <div className="flex flex-col items-center text-center">
          <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-primary text-white shadow-sm">
            <GraduationCap className="h-6 w-6" />
          </div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
            Ceylon Scholar
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Educational Content Admin Portal
          </p>
        </div>

        <Card className="border-slate-200/90 shadow-sm">
          <CardContent className="p-6">
            <div className="mb-5">
              <h2 className="text-base font-semibold text-slate-900">
                Sign in to your account
              </h2>
              <p className="mt-0.5 text-xs text-slate-500">
                Restricted to authorized administrators only.
              </p>
            </div>
            <LoginForm disabled={!isConfigured} />
          </CardContent>
        </Card>

        {!isConfigured && <SupabaseSetupNotice />}

        <div className="flex items-center justify-center gap-1.5 text-xs text-slate-500">
          <ShieldCheck className="h-3.5 w-3.5 text-emerald-700" />
          <span>Protected by Supabase Auth &amp; Row Level Security</span>
        </div>
      </div>
    </div>
  );
}
