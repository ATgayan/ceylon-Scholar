export function getSupabaseConfig() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const anonKey =
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim() ||
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim();

  return {
    url: url && !url.includes("your-project-ref") ? url : null,
    anonKey:
      anonKey && !anonKey.includes("your-supabase-anon-key") ? anonKey : null,
    isConfigured: Boolean(
      url &&
        anonKey &&
        !url.includes("your-project-ref") &&
        !anonKey.includes("your-supabase-anon-key")
    ),
  };
}
