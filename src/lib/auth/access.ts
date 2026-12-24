import "server-only";
import { createServiceClient } from "@/lib/supabase/service";

// Security-critical membership + platform-admin lookups (SPEC §3, §5). SERVER-ONLY.
// Uses the service client deliberately: authorization facts must be resolved
// independently of the policies they gate, and must not depend on the caller's
// own (possibly empty) RLS view.
//
// VERIFY AGAINST DB: academy_members(id, academy_id, user_id, role, status).
// VERIFY AGAINST DB: platform_admins(user_id).

export type MemberRole = "academy_admin" | "teacher" | "student";
export type MemberStatus = "invited" | "active" | "disabled";

export type Membership = {
  id: string;
  academy_id: string;
  user_id: string;
  role: MemberRole;
  status: MemberStatus;
};

// All memberships for a user in one academy. A user holds at most one membership
// per academy, but we return an array to make duplicate/data issues visible.
export async function getMemberships(
  userId: string,
  academyId: string,
): Promise<Membership[]> {
  const service = createServiceClient();
  const { data, error } = await service
    .from("academy_members")
    .select("id, academy_id, user_id, role, status")
    .eq("user_id", userId)
    .eq("academy_id", academyId);

  if (error || !data) return [];
  return data as Membership[];
}

export async function isPlatformAdmin(userId: string): Promise<boolean> {
  const service = createServiceClient();
  const { data, error } = await service
    .from("platform_admins")
    .select("user_id")
    .eq("user_id", userId)
    .maybeSingle();

  if (error) return false;
  return Boolean(data);
}
