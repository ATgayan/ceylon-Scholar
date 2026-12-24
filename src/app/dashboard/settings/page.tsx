import { Suspense } from "react";
import { getAuthState } from "@/lib/supabase/auth";
import { getSupabaseConfig } from "@/lib/supabase/config";
import { SettingsPanel } from "@/components/settings/settings-panel";
import { Skeleton } from "@/components/ui/card";

export const metadata = {
  title: "Settings",
};

async function SettingsContent() {
  const auth = await getAuthState();
  if (!auth.isConfigured || !auth.admin) return null;

  const { url } = getSupabaseConfig();
  let host = "Not configured";
  if (url) {
    try {
      host = new URL(url).host;
    } catch {
      host = "Configured";
    }
  }

  return <SettingsPanel admin={auth.admin} supabaseUrlHost={host} />;
}

export default function SettingsPage() {
  return (
    <Suspense fallback={<Skeleton className="h-[420px] w-full rounded-xl" />}>
      <SettingsContent />
    </Suspense>
  );
}
