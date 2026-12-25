import { NextResponse } from "next/server";
import { missingEnv } from "@/lib/env";
import { createServiceClient } from "@/lib/supabase/service";

export const dynamic = "force-dynamic";

// Health check (SPEC §0.3 / §9): asserts every required env var is present AND
// that Supabase is reachable. Returns 503 if either fails.
export async function GET(req: Request) {
  // TEMP DIAGNOSTIC: /api/health?diag=1 tries a service-role read and reports
  // the exact error. Remove after debugging the service key.
  if (new URL(req.url).searchParams.has("diag")) {
    const out: Record<string, unknown> = {
      has_service_key: Boolean(process.env.SUPABASE_SERVICE_ROLE_KEY),
      service_key_prefix: (process.env.SUPABASE_SERVICE_ROLE_KEY ?? "").slice(0, 6),
      public_url: process.env.NEXT_PUBLIC_SUPABASE_URL ?? null,
    };
    try {
      const svc = createServiceClient();
      const { data, error } = await svc.from("platform_admins").select("user_id").limit(1);
      out.service_read = error ? { ok: false, error: error.message, code: error.code } : { ok: true, rows: data?.length ?? 0 };
    } catch (e) {
      out.service_read = { ok: false, threw: e instanceof Error ? e.message : String(e) };
    }
    return NextResponse.json(out);
  }

  const missing = missingEnv();
  if (missing.length > 0) {
    return NextResponse.json(
      { ok: false, error: "missing_env", missing },
      { status: 503 },
    );
  }

  // Supabase reachability: the Auth health endpoint is public and needs no key.
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL!.trim().replace(/\/$/, "");
  let supabase: { ok: boolean; status?: number; error?: string };
  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 5000);
    const res = await fetch(`${url}/auth/v1/health`, {
      signal: controller.signal,
      cache: "no-store",
    });
    clearTimeout(timeout);
    supabase = res.ok ? { ok: true } : { ok: false, status: res.status };
  } catch (err) {
    supabase = { ok: false, error: err instanceof Error ? err.message : "unreachable" };
  }

  if (!supabase.ok) {
    return NextResponse.json(
      { ok: false, error: "supabase_unreachable", supabase },
      { status: 503 },
    );
  }

  return NextResponse.json({ ok: true, supabase: { ok: true } });
}
