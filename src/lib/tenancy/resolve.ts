import "server-only";
import { createServiceClient } from "@/lib/supabase/service";

// Resolve a tenant from the URL slug (SPEC §2). SERVER-ONLY. academy_id is NEVER
// read from a request body — it comes from the slug, then membership is verified
// against the caller (see guards.ts).
//
// Uses the service client to read a narrow slice of academy metadata so we can
// tell "no such academy" (404) apart from "not your academy" (403) and detect
// suspension. No tenant-owned data is read here.
//
// VERIFY AGAINST DB: table academies(id, slug unique, name, timezone, status).

export type AcademyStatus = "active" | "suspended";

export type Academy = {
  id: string;
  slug: string;
  name: string;
  timezone: string;
  status: AcademyStatus;
};

const SLUG_RE = /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/;

export async function resolveAcademyBySlug(slug: string): Promise<Academy | null> {
  const normalized = slug.trim().toLowerCase();
  if (!SLUG_RE.test(normalized)) return null;

  const service = createServiceClient();
  const { data, error } = await service
    .from("academies")
    .select("id, slug, name, timezone, status")
    .eq("slug", normalized)
    .maybeSingle();

  if (error || !data) return null;
  return data as Academy;
}
