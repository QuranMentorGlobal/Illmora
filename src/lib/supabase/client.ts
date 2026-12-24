"use client";
import { createBrowserClient } from "@supabase/ssr";
import { getPublicSupabaseConfig } from "@/lib/env";

// Browser Supabase client. Uses ONLY public values (URL + anon key). RLS applies.
// Never import the service client (src/lib/supabase/service.ts) here.
export function createBrowserSupabase() {
  const { url, anonKey } = getPublicSupabaseConfig();
  return createBrowserClient(url, anonKey);
}
