// Single source of truth for environment variables (SPEC §0.3).
// Every variable the app depends on is declared here and asserted by GET /api/health.
//
// IMPORTANT server/client boundary:
//   - NEXT_PUBLIC_* vars are inlined into the client bundle by Next — safe to expose.
//   - SUPABASE_SERVICE_ROLE_KEY and the Resend vars are SERVER-ONLY. They are listed
//     here by NAME only; their VALUES are read exclusively in server-only modules
//     (src/lib/supabase/service.ts, the email route). This module never exports a
//     secret value, so importing it from a client component leaks nothing.

// Server-only required vars. Values must never reach the browser.
export const REQUIRED_SERVER_ENV = [
  "RESEND_API_KEY", // Resend API key, used to email early-access requests
  "EMAIL_FROM", // Verified sender, e.g. "Illmora <hello@illmora.com>"
  "EARLY_ACCESS_TO", // Inbox that receives early-access requests
  "SUPABASE_SERVICE_ROLE_KEY", // Supabase service role; server-only (src/lib/supabase/service.ts)
] as const;

// Public required vars. Inlined into the client bundle.
export const REQUIRED_PUBLIC_ENV = [
  "NEXT_PUBLIC_SUPABASE_URL",
  "NEXT_PUBLIC_SUPABASE_ANON_KEY",
] as const;

export const REQUIRED_ENV = [
  ...REQUIRED_SERVER_ENV,
  ...REQUIRED_PUBLIC_ENV,
] as const;

export type RequiredEnvKey = (typeof REQUIRED_ENV)[number];

export function missingEnv(): RequiredEnvKey[] {
  return REQUIRED_ENV.filter((key) => !process.env[key]?.trim());
}

export function getEnv(key: RequiredEnvKey): string {
  const value = process.env[key]?.trim();
  if (!value) throw new Error(`Missing required environment variable: ${key}`);
  return value;
}

// Public Supabase config. Safe to call from client code — these are public values.
// NOTE: reference the NEXT_PUBLIC_* names as static string literals so Next inlines
// them into the client bundle (dynamic process.env[key] access is NOT inlined).
export function getPublicSupabaseConfig(): { url: string; anonKey: string } {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim();
  if (!url || !anonKey) {
    throw new Error(
      "Missing NEXT_PUBLIC_SUPABASE_URL or NEXT_PUBLIC_SUPABASE_ANON_KEY.",
    );
  }
  return { url, anonKey };
}

// Optional. Used for sitemap, robots, canonical URLs and auth email redirect links.
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? "https://illmora.com").replace(
  /\/$/,
  "",
);
