import { NextResponse } from "next/server";
import { missingEnv } from "@/lib/env";

export const dynamic = "force-dynamic";

// Health check (SPEC §0.3 / §9): asserts every required env var is present AND
// that Supabase is reachable. Returns 503 if either fails.
export async function GET() {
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
