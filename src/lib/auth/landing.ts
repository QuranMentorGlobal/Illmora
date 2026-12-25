import "server-only";
import { createServiceClient } from "@/lib/supabase/service";
import { isPlatformAdmin, type MemberRole } from "@/lib/auth/access";

// Where to send a user right after sign-in (SPEC §2/§3 portals). Server-only.
// Priority: platform admin -> super-admin; otherwise their first ACTIVE academy
// membership -> that role's portal; otherwise the landing page.
//
// VERIFY AGAINST DB: academy_members(user_id, academy_id, role, status),
// academies(id, slug).

function portalFor(role: MemberRole): string {
  if (role === "academy_admin") return "admin";
  if (role === "teacher") return "teacher";
  return "student";
}

export async function resolveLandingPath(userId: string): Promise<string> {
  if (await isPlatformAdmin(userId)) return "/super-admin";

  const svc = createServiceClient();
  const { data: memberships } = await svc
    .from("academy_members")
    .select("academy_id, role")
    .eq("user_id", userId)
    .eq("status", "active")
    .limit(1);

  const membership = memberships?.[0] as { academy_id: string; role: MemberRole } | undefined;
  if (!membership) return "/";

  const { data: academy } = await svc
    .from("academies")
    .select("slug")
    .eq("id", membership.academy_id)
    .maybeSingle();

  const slug = (academy as { slug?: string } | null)?.slug;
  if (!slug) return "/";

  return `/${slug}/${portalFor(membership.role)}`;
}
