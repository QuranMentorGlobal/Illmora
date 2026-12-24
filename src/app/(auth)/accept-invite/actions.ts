"use server";
import { createHash } from "node:crypto";
import { z } from "zod";
import { redirect } from "next/navigation";
import { createServiceClient } from "@/lib/supabase/service";
import { requireSessionUser } from "@/lib/auth/session";

// Invite acceptance (SPEC §4, §6.4). Runs server-side with the service role.
// The link carries a RAW token; only its hash is stored in the DB. We hash the
// token here and let a SECURITY DEFINER Postgres function do the whole thing
// ATOMICALLY in one transaction: verify the invite is unexpired and unaccepted,
// verify the invited email matches the caller, insert academy_members, and
// stamp accepted_at. Doing these as separate PostgREST calls would not be
// atomic, so the RPC is required.
//
// VERIFY AGAINST DB: function public.accept_invitation(p_token_hash text, p_user_id uuid)
//   returning (academy_slug text, role text); raises on expired / wrong-email /
//   already-accepted / not-found. Must hash-compare against invitations.token_hash.
// VERIFY AGAINST DB: invitations.token_hash is SHA-256 hex of the raw token.

export type AcceptState = { ok: boolean; error?: string };

const tokenSchema = z.object({
  token: z.string().trim().min(16, "This invite link is invalid.").max(512),
});

function hashToken(raw: string): string {
  return createHash("sha256").update(raw).digest("hex");
}

export async function acceptInviteAction(
  _prev: AcceptState,
  formData: FormData,
): Promise<AcceptState> {
  const parsed = tokenSchema.safeParse({ token: formData.get("token") });
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid invite." };
  }

  // The caller must be signed in (and, per Supabase config, email-verified) as
  // the invited address. The RPC re-checks the email match against auth.users.
  let user;
  try {
    user = await requireSessionUser();
  } catch {
    return { ok: false, error: "Please sign in with the invited email, then open the link again." };
  }

  const tokenHash = hashToken(parsed.data.token);
  const service = createServiceClient();

  const { data, error } = await service.rpc("accept_invitation", {
    p_token_hash: tokenHash,
    p_user_id: user.id,
  });
  if (error) {
    // The function raises a friendly message for expired / wrong-email / used links.
    return { ok: false, error: error.message || "This invite could not be accepted." };
  }

  // VERIFY AGAINST DB: shape of the returned row. Expected: { academy_slug, role }.
  const row = Array.isArray(data) ? data[0] : data;
  const slug = row?.academy_slug as string | undefined;
  const role = row?.role as string | undefined;

  if (slug && role) {
    const portal =
      role === "academy_admin" ? "admin" : role === "teacher" ? "teacher" : "student";
    redirect(`/${slug}/${portal}`);
  }
  redirect("/");
}
