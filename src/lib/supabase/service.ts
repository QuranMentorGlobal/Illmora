import "server-only";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { getPublicSupabaseConfig } from "@/lib/env";

// SERVER-ONLY (SPEC §5.6). This module uses the service-role key, which bypasses
// RLS. It must never be imported into a client bundle:
//   - `import "server-only"` throws at build if a client module imports this.
//   - ESLint forbids importing it from components / "use client" files.
//   - scripts/check-client-bundle.mjs greps the built client chunks for the
//     sentinel below and for SUPABASE_SERVICE_ROLE_KEY.
//
// Must stay in sync with scripts/check-client-bundle.mjs.
export const SERVICE_MODULE_SENTINEL =
  "ILLMORA_SERVICE_ROLE_MODULE_DO_NOT_SHIP_TO_CLIENT";

let cached: SupabaseClient | null = null;

// TEMP DIAGNOSTIC: describe which env var / key type the service client uses,
// without exposing any secret value. Remove with the /api/health?diag probe.
export function describeServiceKey(): { source: string; kind: string } {
  const secret = process.env.SUPABASE_SECRET_KEY?.trim();
  const legacy = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  const key = secret || legacy;
  const source = secret
    ? "SUPABASE_SECRET_KEY"
    : legacy
      ? "SUPABASE_SERVICE_ROLE_KEY"
      : "none";
  let kind = "none";
  if (key) {
    if (key.startsWith("sb_publishable_")) kind = "publishable(anon)";
    else if (key.startsWith("sb_secret_")) kind = "secret(service)";
    else if (key.startsWith("eyJ")) {
      kind = "jwt";
      try {
        const payload = JSON.parse(
          Buffer.from(key.split(".")[1], "base64").toString("utf8"),
        );
        kind = `jwt:role=${payload.role}`;
      } catch {
        kind = "jwt:unparseable";
      }
    } else {
      kind = "other";
    }
  }
  return { source, kind };
}

/**
 * Supabase client authenticated with the service-role key. Bypasses RLS.
 * Use ONLY for operations that are deliberately cross-tenant or pre-auth:
 * invite acceptance, cron jobs, and audited super-admin actions (SPEC §5.6).
 * Never use it to serve ordinary tenant-scoped reads/writes — those go through
 * the RLS-enforced server client so policies apply.
 */
export function createServiceClient(): SupabaseClient {
  if (cached) return cached;

  const { url } = getPublicSupabaseConfig();
  // Prefer the new Supabase secret key (sb_secret_...) which the Supabase/Vercel
  // integration provisions; fall back to the legacy service-role JWT. Both grant
  // service_role access and bypass RLS. (The legacy SUPABASE_SERVICE_ROLE_KEY env
  // var set by some integrations may resolve to the anon role — a 42501 permission
  // error — so the secret key is the reliable source.)
  const serviceRoleKey = (
    process.env.SUPABASE_SECRET_KEY ?? process.env.SUPABASE_SERVICE_ROLE_KEY
  )?.trim();
  if (!serviceRoleKey) {
    throw new Error(
      "Missing required environment variable: SUPABASE_SECRET_KEY (or SUPABASE_SERVICE_ROLE_KEY)",
    );
  }

  cached = createClient(url, serviceRoleKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
      detectSessionInUrl: false,
    },
  });
  return cached;
}
