import "server-only";
import { requireSessionUser, type SessionUser } from "@/lib/auth/session";
import { resolveAcademyBySlug, type Academy } from "@/lib/tenancy/resolve";
import {
  getMemberships,
  isPlatformAdmin,
  type MemberRole,
  type Membership,
} from "@/lib/auth/access";
import { writeAudit } from "@/lib/audit";
import { GuardError } from "@/lib/auth/errors";

// Server-side authorization (SPEC §2, §3, §5). UI hiding is never authorization.
// Tenant comes from the slug and is verified against the caller's ACTIVE
// membership. These functions throw GuardError; pages map that to 404/redirect
// via guard-page.ts.

export type GuardContext = {
  user: SessionUser;
  academy: Academy;
  membership: Membership;
};

// Active membership in an existing, active academy.
export async function requireMember(slug: string): Promise<GuardContext> {
  const user = await requireSessionUser();

  const academy = await resolveAcademyBySlug(slug);
  if (!academy) throw new GuardError("not_found");
  if (academy.status !== "active") throw new GuardError("academy_suspended");

  const memberships = await getMemberships(user.id, academy.id);
  const active = memberships.find((m) => m.status === "active");
  if (!active) throw new GuardError("forbidden");

  return { user, academy, membership: active };
}

// Active membership whose role is one of `roles`.
export async function requireRole(
  slug: string,
  roles: MemberRole[],
): Promise<GuardContext> {
  const ctx = await requireMember(slug);
  if (!roles.includes(ctx.membership.role)) {
    throw new GuardError("forbidden_role");
  }
  return ctx;
}

// Record-level ownership (SPEC §3): academy_admin has full access within the
// academy; a teacher only for records they are assigned to; a student only for
// their own rows. Assignment/ownership facts are resolved by the caller against
// the real tables and passed in.
//
// VERIFY AGAINST DB: how teacher assignment is derived (classes.teacher_id /
// class_sessions.teacher_id) and how student ownership is derived
// (session_participants.student_id -> student_profiles.member_id = user).
export type OwnRecordOpts = {
  ownerUserId?: string | null; // the user who owns the record (student case)
  isAssignedTeacher?: boolean; // precomputed: caller teaches this record (teacher case)
};

export function requireOwnRecord(ctx: GuardContext, opts: OwnRecordOpts): GuardContext {
  switch (ctx.membership.role) {
    case "academy_admin":
      return ctx; // full access within the academy
    case "teacher":
      if (opts.isAssignedTeacher === true) return ctx;
      throw new GuardError("forbidden");
    case "student":
      if (opts.ownerUserId && opts.ownerUserId === ctx.user.id) return ctx;
      throw new GuardError("forbidden");
    default:
      throw new GuardError("forbidden");
  }
}

// Platform owner (SPEC §3). Checks platform_admins via the service role.
export async function requirePlatformAdmin(): Promise<SessionUser> {
  const user = await requireSessionUser();
  if (!(await isPlatformAdmin(user.id))) {
    throw new GuardError("forbidden");
  }
  return user;
}

// Super-admin cross-tenant access (SPEC §3, §9): requires a non-empty reason and
// writes an audit_log row BEFORE access is granted. No reason -> rejected.
export async function requirePlatformAdminWithReason(args: {
  reason: string;
  action: string;
  target: string;
  academyId?: string | null;
}): Promise<SessionUser> {
  const user = await requirePlatformAdmin();

  const reason = args.reason?.trim();
  if (!reason) {
    throw new GuardError("forbidden", "A reason is required for cross-tenant access.");
  }

  // Audit first; if auditing fails, access is NOT granted (writeAudit throws).
  await writeAudit({
    actorUserId: user.id,
    action: args.action,
    target: args.target,
    reason,
    academyId: args.academyId ?? null,
  });

  return user;
}
