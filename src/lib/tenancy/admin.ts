import "server-only";
import { createServiceClient } from "@/lib/supabase/service";
import type { AcademyStatus } from "@/lib/tenancy/resolve";

// Super-admin (platform) read layer (SPEC §2, §3). SERVER-ONLY. Uses the service
// client deliberately: the platform owner's view spans every tenant and must not
// depend on the caller's RLS view. No tenant-owned lesson data is read here — only
// academy metadata, membership counts, platform admins and the audit log.
//
// VERIFY AGAINST DB: academies(id, slug, name, timezone, status).
// VERIFY AGAINST DB: academy_members(id, academy_id, user_id, role, status).
// VERIFY AGAINST DB: platform_admins(user_id).
// VERIFY AGAINST DB: audit_log(id, academy_id, actor_user_id, action, target,
//   reason, created_at).

export type MemberCounts = {
  total: number;
  active: number;
  academy_admin: number;
  teacher: number;
  student: number;
};

export type AcademyOverview = {
  id: string;
  slug: string;
  name: string;
  timezone: string;
  status: AcademyStatus;
  counts: MemberCounts;
};

export type PlatformStats = {
  academies: number;
  activeAcademies: number;
  suspendedAcademies: number;
  members: number;
};

export type AuditRow = {
  id: string;
  academyId: string | null;
  actorUserId: string;
  actorEmail: string | null;
  action: string;
  target: string;
  reason: string | null;
  createdAt: string | null;
};

export type PlatformAdminRow = {
  userId: string;
  email: string | null;
};

type MemberSlice = { academy_id: string; role: string; status: string };
type AcademySlice = {
  id: string;
  slug: string;
  name: string;
  timezone: string;
  status: string;
};

function emptyCounts(): MemberCounts {
  return { total: 0, active: 0, academy_admin: 0, teacher: 0, student: 0 };
}

// Maps user ids -> email for display. Resolves against auth.users via the admin
// API (the app never queries auth.users directly).
// NOTE (scale): reads the first page of auth users. Fine for Phase 1; paginate
// if the user base grows past perPage.
async function userEmailMap(userIds: string[]): Promise<Map<string, string>> {
  const wanted = new Set(userIds.filter(Boolean));
  const map = new Map<string, string>();
  if (wanted.size === 0) return map;

  const service = createServiceClient();
  const { data, error } = await service.auth.admin.listUsers({ page: 1, perPage: 1000 });
  if (error || !data) return map;
  for (const u of data.users) {
    if (u.email && wanted.has(u.id)) map.set(u.id, u.email);
  }
  return map;
}

export async function getAcademyOverview(): Promise<{
  academies: AcademyOverview[];
  stats: PlatformStats;
}> {
  const service = createServiceClient();
  const [academiesRes, membersRes] = await Promise.all([
    service.from("academies").select("id, slug, name, timezone, status").order("name"),
    service.from("academy_members").select("academy_id, role, status"),
  ]);

  const academies = (academiesRes.data ?? []) as AcademySlice[];
  const members = (membersRes.data ?? []) as MemberSlice[];

  const countsByAcademy = new Map<string, MemberCounts>();
  for (const m of members) {
    const c = countsByAcademy.get(m.academy_id) ?? emptyCounts();
    c.total += 1;
    if (m.status === "active") c.active += 1;
    if (m.role === "academy_admin") c.academy_admin += 1;
    else if (m.role === "teacher") c.teacher += 1;
    else if (m.role === "student") c.student += 1;
    countsByAcademy.set(m.academy_id, c);
  }

  const rows: AcademyOverview[] = academies.map((a) => ({
    id: a.id,
    slug: a.slug,
    name: a.name,
    timezone: a.timezone,
    status: (a.status === "active" ? "active" : "suspended") as AcademyStatus,
    counts: countsByAcademy.get(a.id) ?? emptyCounts(),
  }));

  const stats: PlatformStats = {
    academies: rows.length,
    activeAcademies: rows.filter((r) => r.status === "active").length,
    suspendedAcademies: rows.filter((r) => r.status !== "active").length,
    members: members.length,
  };

  return { academies: rows, stats };
}

export async function getRecentAudit(limit = 20): Promise<AuditRow[]> {
  const service = createServiceClient();
  const { data, error } = await service
    .from("audit_log")
    .select("id, academy_id, actor_user_id, action, target, reason, created_at")
    .order("created_at", { ascending: false })
    .limit(limit);
  if (error || !data) return [];

  const rows = data as Array<{
    id: string;
    academy_id: string | null;
    actor_user_id: string;
    action: string;
    target: string;
    reason: string | null;
    created_at: string | null;
  }>;
  const emails = await userEmailMap(rows.map((r) => r.actor_user_id));

  return rows.map((r) => ({
    id: r.id,
    academyId: r.academy_id,
    actorUserId: r.actor_user_id,
    actorEmail: emails.get(r.actor_user_id) ?? null,
    action: r.action,
    target: r.target,
    reason: r.reason,
    createdAt: r.created_at,
  }));
}

export async function getPlatformAdmins(): Promise<PlatformAdminRow[]> {
  const service = createServiceClient();
  const { data, error } = await service.from("platform_admins").select("user_id");
  if (error || !data) return [];

  const rows = data as Array<{ user_id: string }>;
  const emails = await userEmailMap(rows.map((r) => r.user_id));
  return rows.map((r) => ({ userId: r.user_id, email: emails.get(r.user_id) ?? null }));
}
