import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { getPublicSupabaseConfig } from "@/lib/env";

// RLS-enforced Supabase client for Server Components, Route Handlers and Server
// Actions. It carries the caller's auth cookie, so every query runs as the
// signed-in user and Postgres RLS applies (SPEC §2, §5). Use this for all
// tenant-scoped reads/writes; use the service client only for the narrow
// cross-tenant cases in service.ts.
export async function createServerSupabase() {
  const { url, anonKey } = getPublicSupabaseConfig();
  const cookieStore = await cookies();

  return createServerClient(url, anonKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        // In a Server Component the cookie store is read-only; Next throws on
        // write. Session refresh happens in the proxy (src/proxy.ts), so
        // swallowing here is safe.
        try {
          cookiesToSet.forEach(({ name, value, options }) => {
            cookieStore.set(name, value, options);
          });
        } catch {
          // no-op outside a Route Handler / Server Action
        }
      },
    },
  });
}
