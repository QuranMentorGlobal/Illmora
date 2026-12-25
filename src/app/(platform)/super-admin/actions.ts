"use server";
import { z } from "zod";
import { revalidatePath } from "next/cache";
import {
  requirePlatformAdmin,
  requirePlatformAdminWithReason,
} from "@/lib/auth/guards";
import { writeAudit } from "@/lib/audit";
import { isGuardError } from "@/lib/auth/errors";
import { createServiceClient } from "@/lib/supabase/service";

// Super-admin server actions (SPEC §3, §9). Every input is Zod-validated; the
// academy_id/status come from the form but are acted on only through the service
// client AFTER the platform-admin guard. Tenant-affecting changes (suspend /
// activate) go through requirePlatformAdminWithReason, which writes an audit row
// BEFORE the change and refuses without a reason.

export type ActionState = { ok: boolean; error?: string; message?: string };

const SLUG_RE = /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/;

const CreateAcademySchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters.").max(120),
  slug: z
    .string()
    .trim()
    .toLowerCase()
    .regex(SLUG_RE, "Slug: lowercase letters, numbers and hyphens only."),
  timezone: z.string().trim().min(1).max(64),
});

const SetStatusSchema = z.object({
  academyId: z.string().trim().min(1),
  status: z.enum(["active", "suspended"]),
  reason: z.string().trim().min(3, "Enter a short reason (at least 3 characters).").max(500),
});

function firstIssue(error: z.ZodError): string {
  return error.issues[0]?.message ?? "Invalid input.";
}

export async function createAcademyAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  let userId: string;
  try {
    const user = await requirePlatformAdmin();
    userId = user.id;
  } catch (e) {
    if (isGuardError(e)) return { ok: false, error: "Not authorized." };
    throw e;
  }

  const parsed = CreateAcademySchema.safeParse({
    name: formData.get("name"),
    slug: formData.get("slug"),
    timezone: formData.get("timezone") || "UTC",
  });
  if (!parsed.success) return { ok: false, error: firstIssue(parsed.error) };
  const { name, slug, timezone } = parsed.data;

  const service = createServiceClient();

  const { data: existing } = await service
    .from("academies")
    .select("id")
    .eq("slug", slug)
    .maybeSingle();
  if (existing) return { ok: false, error: `The slug "${slug}" is already in use.` };

  const { data, error } = await service
    .from("academies")
    .insert({ name, slug, timezone, status: "active" })
    .select("id")
    .single();
  if (error || !data) {
    return { ok: false, error: error?.message ?? "Could not create the academy." };
  }

  await writeAudit({
    actorUserId: userId,
    action: "academy.create",
    target: `academy:${data.id}`,
    academyId: data.id,
  });

  revalidatePath("/super-admin");
  return { ok: true, message: `Created "${name}".` };
}

export async function setAcademyStatusAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const parsed = SetStatusSchema.safeParse({
    academyId: formData.get("academyId"),
    status: formData.get("status"),
    reason: formData.get("reason"),
  });
  if (!parsed.success) return { ok: false, error: firstIssue(parsed.error) };
  const { academyId, status, reason } = parsed.data;

  try {
    // Writes an audit row BEFORE the change; throws GuardError without a reason.
    await requirePlatformAdminWithReason({
      reason,
      action: status === "active" ? "academy.activate" : "academy.suspend",
      target: `academy:${academyId}`,
      academyId,
    });
  } catch (e) {
    if (isGuardError(e)) return { ok: false, error: "Not authorized, or reason missing." };
    throw e;
  }

  const service = createServiceClient();
  const { error } = await service.from("academies").update({ status }).eq("id", academyId);
  if (error) return { ok: false, error: error.message };

  revalidatePath("/super-admin");
  return {
    ok: true,
    message: status === "active" ? "Academy activated." : "Academy suspended.",
  };
}
