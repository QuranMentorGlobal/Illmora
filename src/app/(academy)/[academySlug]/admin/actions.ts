"use server";
import { createHash, randomBytes } from "node:crypto";
import { z } from "zod";
import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { requireRole } from "@/lib/auth/guards";
import { writeAudit } from "@/lib/audit";
import { isGuardError } from "@/lib/auth/errors";
import { createServiceClient } from "@/lib/supabase/service";
import type { GuardContext } from "@/lib/auth/guards";

// Admin portal server actions (SPEC §3, §4). The academy is resolved from the
// slug and the caller is re-verified as an active academy_admin of THAT academy
// on every call — the slug/ids in the form are never trusted on their own. Every
// input is Zod-validated and every change is audited. An admin cannot change
// their own membership (prevents self-lockout).

export type AdminActionState = {
  ok: boolean;
  error?: string;
  message?: string;
  inviteLink?: string;
};

const ROLES = ["academy_admin", "teacher", "student"] as const;

const RoleSchema = z.object({
  slug: z.string().trim().min(1),
  membershipId: z.string().trim().min(1),
  role: z.enum(ROLES),
});

const StatusSchema = z.object({
  slug: z.string().trim().min(1),
  membershipId: z.string().trim().min(1),
  status: z.enum(["active", "disabled"]),
});

const InviteSchema = z.object({
  slug: z.string().trim().min(1),
  email: z.string().trim().toLowerCase().email("Enter a valid email address."),
  role: z.enum(ROLES),
});

const CancelInviteSchema = z.object({
  slug: z.string().trim().min(1),
  inviteId: z.string().trim().min(1),
});

function firstIssue(error: z.ZodError): string {
  return error.issues[0]?.message ?? "Invalid input.";
}

// Re-verify academy_admin for the slug. Returns the guard context, or an error
// state to hand straight back to the client.
async function guardAdmin(
  slug: string,
): Promise<{ ctx: GuardContext } | { error: AdminActionState }> {
  try {
    const ctx = await requireRole(slug, ["academy_admin"]);
    return { ctx };
  } catch (e) {
    if (isGuardError(e)) return { error: { ok: false, error: "Not authorized." } };
    throw e;
  }
}

export async function setMemberRoleAction(
  _prev: AdminActionState,
  formData: FormData,
): Promise<AdminActionState> {
  const parsed = RoleSchema.safeParse({
    slug: formData.get("slug"),
    membershipId: formData.get("membershipId"),
    role: formData.get("role"),
  });
  if (!parsed.success) return { ok: false, error: firstIssue(parsed.error) };

  const guard = await guardAdmin(parsed.data.slug);
  if ("error" in guard) return guard.error;
  const { ctx } = guard;

  const service = createServiceClient();
  const { data: target } = await service
    .from("academy_members")
    .select("id, academy_id, user_id")
    .eq("id", parsed.data.membershipId)
    .maybeSingle();
  if (!target || target.academy_id !== ctx.academy.id) {
    return { ok: false, error: "Member not found in this academy." };
  }
  if (target.user_id === ctx.user.id) {
    return { ok: false, error: "You can't change your own role." };
  }

  const { error } = await service
    .from("academy_members")
    .update({ role: parsed.data.role })
    .eq("id", target.id);
  if (error) return { ok: false, error: error.message };

  await writeAudit({
    actorUserId: ctx.user.id,
    action: "member.set_role",
    target: `member:${target.id}:${parsed.data.role}`,
    academyId: ctx.academy.id,
  });

  revalidatePath(`/${parsed.data.slug}/admin`);
  return { ok: true, message: "Role updated." };
}

export async function setMemberStatusAction(
  _prev: AdminActionState,
  formData: FormData,
): Promise<AdminActionState> {
  const parsed = StatusSchema.safeParse({
    slug: formData.get("slug"),
    membershipId: formData.get("membershipId"),
    status: formData.get("status"),
  });
  if (!parsed.success) return { ok: false, error: firstIssue(parsed.error) };

  const guard = await guardAdmin(parsed.data.slug);
  if ("error" in guard) return guard.error;
  const { ctx } = guard;

  const service = createServiceClient();
  const { data: target } = await service
    .from("academy_members")
    .select("id, academy_id, user_id")
    .eq("id", parsed.data.membershipId)
    .maybeSingle();
  if (!target || target.academy_id !== ctx.academy.id) {
    return { ok: false, error: "Member not found in this academy." };
  }
  if (target.user_id === ctx.user.id) {
    return { ok: false, error: "You can't change your own status." };
  }

  const { error } = await service
    .from("academy_members")
    .update({ status: parsed.data.status })
    .eq("id", target.id);
  if (error) return { ok: false, error: error.message };

  await writeAudit({
    actorUserId: ctx.user.id,
    action: "member.set_status",
    target: `member:${target.id}:${parsed.data.status}`,
    academyId: ctx.academy.id,
  });

  revalidatePath(`/${parsed.data.slug}/admin`);
  return { ok: true, message: "Status updated." };
}

export async function inviteMemberAction(
  _prev: AdminActionState,
  formData: FormData,
): Promise<AdminActionState> {
  const parsed = InviteSchema.safeParse({
    slug: formData.get("slug"),
    email: formData.get("email"),
    role: formData.get("role"),
  });
  if (!parsed.success) return { ok: false, error: firstIssue(parsed.error) };

  const guard = await guardAdmin(parsed.data.slug);
  if ("error" in guard) return guard.error;
  const { ctx } = guard;

  const service = createServiceClient();

  // The link carries a RAW token; only its SHA-256 hash is stored, matching the
  // accept_invitation flow (accept-invite/actions.ts).
  const rawToken = randomBytes(32).toString("hex");
  const tokenHash = createHash("sha256").update(rawToken).digest("hex");
  const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString();

  // VERIFY AGAINST DB: invitations insert columns (academy_id, email, role,
  //   token_hash, expires_at). If the table requires other NOT NULL columns
  //   (e.g. invited_by), this returns a PostgREST error shown to the admin.
  const { error } = await service.from("invitations").insert({
    academy_id: ctx.academy.id,
    email: parsed.data.email,
    role: parsed.data.role,
    token_hash: tokenHash,
    expires_at: expiresAt,
  });
  if (error) return { ok: false, error: `Could not create invite: ${error.message}` };

  await writeAudit({
    actorUserId: ctx.user.id,
    action: "member.invite",
    target: `invite:${parsed.data.email}:${parsed.data.role}`,
    academyId: ctx.academy.id,
  });

  const h = await headers();
  const host = h.get("host");
  const proto = h.get("x-forwarded-proto") ?? "https";
  const inviteLink = host
    ? `${proto}://${host}/accept-invite?token=${encodeURIComponent(rawToken)}`
    : `/accept-invite?token=${encodeURIComponent(rawToken)}`;

  revalidatePath(`/${parsed.data.slug}/admin`);
  return {
    ok: true,
    message: `Invite created for ${parsed.data.email}. Share this link:`,
    inviteLink,
  };
}

export async function cancelInviteAction(
  _prev: AdminActionState,
  formData: FormData,
): Promise<AdminActionState> {
  const parsed = CancelInviteSchema.safeParse({
    slug: formData.get("slug"),
    inviteId: formData.get("inviteId"),
  });
  if (!parsed.success) return { ok: false, error: firstIssue(parsed.error) };

  const guard = await guardAdmin(parsed.data.slug);
  if ("error" in guard) return guard.error;
  const { ctx } = guard;

  const service = createServiceClient();
  // Scope the delete to this academy so an id from another tenant cannot be hit.
  const { error } = await service
    .from("invitations")
    .delete()
    .eq("id", parsed.data.inviteId)
    .eq("academy_id", ctx.academy.id);
  if (error) return { ok: false, error: error.message };

  await writeAudit({
    actorUserId: ctx.user.id,
    action: "member.invite_cancel",
    target: `invite:${parsed.data.inviteId}`,
    academyId: ctx.academy.id,
  });

  revalidatePath(`/${parsed.data.slug}/admin`);
  return { ok: true, message: "Invite cancelled." };
}
