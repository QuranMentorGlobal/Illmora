import { NextResponse } from "next/server";
import { missingEnv } from "@/lib/env";

export const dynamic = "force-dynamic";

export function GET() {
  const missing = missingEnv();
  if (missing.length > 0) {
    return NextResponse.json({ ok: false, missing }, { status: 503 });
  }
  return NextResponse.json({ ok: true });
}
