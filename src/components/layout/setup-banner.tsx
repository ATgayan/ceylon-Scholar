import { Database, ShieldAlert, Terminal } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";

export function SupabaseSetupNotice() {
  return (
    <Card className="mx-auto my-8 max-w-2xl border-amber-200 bg-amber-50/40">
      <CardContent className="p-6">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-amber-100 text-amber-800">
            <Database className="h-5 w-5" />
          </div>
          <div className="space-y-3">
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                Connect Your Supabase Database
              </h2>
              <p className="mt-1 text-sm text-slate-600">
                Ceylon Scholar Admin connects directly to your live Supabase
                PostgreSQL database (the same database used by your Flutter app).
                No mock data is loaded.
              </p>
            </div>
            <div className="rounded-lg border border-amber-200/80 bg-white p-4 text-xs leading-relaxed text-slate-700">
              <div className="mb-2 flex items-center gap-1.5 font-semibold text-slate-900">
                <Terminal className="h-3.5 w-3.5" />
                Quick Setup Steps
              </div>
              <ol className="list-decimal space-y-1.5 pl-4">
                <li>
                  Copy <code className="rounded bg-slate-100 px-1">.env.example</code> to{" "}
                  <code className="rounded bg-slate-100 px-1">.env.local</code>.
                </li>
                <li>
                  Fill in{" "}
                  <code className="rounded bg-slate-100 px-1">
                    NEXT_PUBLIC_SUPABASE_URL
                  </code>{" "}
                  and{" "}
                  <code className="rounded bg-slate-100 px-1">
                    NEXT_PUBLIC_SUPABASE_ANON_KEY
                  </code>
                  .
                </li>
                <li>
                  Run the SQL migration files in{" "}
                  <code className="rounded bg-slate-100 px-1">
                    supabase/migrations/
                  </code>{" "}
                  inside your Supabase SQL Editor.
                </li>
                <li>
                  Insert your admin Auth user UUID into{" "}
                  <code className="rounded bg-slate-100 px-1">
                    public.admin_users
                  </code>{" "}
                  with role <code className="rounded bg-slate-100 px-1">super_admin</code>.
                </li>
                <li>Restart the Next.js server and sign in at <code className="rounded bg-slate-100 px-1">/login</code>.</li>
              </ol>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

export function AdminAccessDeniedNotice({
  email,
  error,
}: {
  email?: string;
  error?: string;
}) {
  return (
    <Card className="mx-auto my-8 max-w-xl border-red-200 bg-red-50/40">
      <CardContent className="p-6">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-red-100 text-red-700">
            <ShieldAlert className="h-5 w-5" />
          </div>
          <div className="space-y-2">
            <h2 className="text-base font-semibold text-slate-900">
              Administrator Access Required
            </h2>
            <p className="text-sm text-slate-600">
              {error ??
                `The signed-in account (${email || "unknown"}) is not listed in public.admin_users. Student accounts cannot access or modify educational content.`}
            </p>
            <p className="text-xs text-slate-500">
              To grant access, ask a super administrator to insert this user&apos;s
              Auth UUID into{" "}
              <code className="rounded bg-white px-1 py-0.5 text-slate-700">
                public.admin_users
              </code>{" "}
              via the Supabase SQL Editor.
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
