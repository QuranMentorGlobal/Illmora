import "server-only";
import { createServiceClient } from "@/lib/supabase/service";
import { getUserEmailMap } from "@/lib/auth/users";
import type { MemberRole, MemberStatus } from "@/lib/auth/access";

// Academy-scoped member + invitation reads for the Admin portal (SPEC §2, §3).
// SERVER-ONLY. academy_id is always passed in by a caller that has already
// verified the caller's academy_admin membership (guards.ts); it is never read
// from a request body here.
//
// VERIFY AGAINST DB: academy_members(id, academy_id, user_id, role, status).
// VERIFY AGAINST DB: invitations(id, academy_id, email, role, token_hash,
//   expires_at, accepted_at, created_at).

export type AcademyMember = {
  id: string;
  userId: string;
  email: string | null;
  role: MemberRole;
  status: MemberStatus;
};

export type PendingInvite = {
  id: string;
  email: string;
  role: string;
  expiresAt: string | null;
  createdAt: string | null;
};

export async function getAcademyMembers(academyId: string): Promise<AcademyMember[]> {
  const service = createServiceClient();
  const { data, error } = await service
    .from("academy_members")
    .select("id, user_id, role, status")
    .eq("academy_id", academyId);
  if (error || !data) return [];

  const rows = data as Array<{
    id: string;
    user_id: string;
    role: string;
    status: string;
  }>;
  const emails = await getUserEmailMap(rows.map((r) => r.user_id));

  return rows
    .map((r) => ({
      id: r.id,
      userId: r.user_id,
      email: emails.get(r.user_id) ?? null,
      role: r.role as MemberRole,
      status: r.status as MemberStatus,
    }))
    .sort((a, b) => (a.email ?? a.userId).localeCompare(b.email ?? b.userId));
}

export async function getPendingInvitations(academyId: string): Promise<PendingInvite[]> {
  const service = createServiceClient();
  const nowIso = new Date().toISOString();
  const { data, error } = await service
    .from("invitations")
    .select("id, email, role, expires_at, accepted_at, created_at")
    .eq("academy_id", academyId)
    .is("accepted_at", null)
    .gt("expires_at", nowIso)
    .order("created_at", { ascending: false });
  if (error || !data) return [];

  const rows = data as Array<{
    id: string;
    email: string;
    role: string;
    expires_at: string | null;
    created_at: string | null;
  }>;
  return rows.map((r) => ({
    id: r.id,
    email: r.email,
    role: r.role,
    expiresAt: r.expires_at,
    createdAt: r.created_at,
  }));
}
