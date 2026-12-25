"use server";
import { z } from "zod";
import { redirect } from "next/navigation";
import { createServerSupabase } from "@/lib/supabase/server";
import { getRequestOrigin } from "@/lib/auth/origin";
import { resolveLandingPath } from "@/lib/auth/landing";

// All auth inputs are zod-validated server-side (SPEC §0.6). These actions never
// trust the client for anything beyond email + password; role and academy
// membership are resolved elsewhere, server-side.

export type ActionState = { ok: boolean; error?: string };

const emailSchema = z.string().trim().toLowerCase().email().max(200);
const passwordSchema = z.string().min(8, "Password must be at least 8 characters.").max(200);

const credentialsSchema = z.object({
  email: emailSchema,
  password: passwordSchema,
});

function fieldsFrom(formData: FormData) {
  return {
    email: formData.get("email"),
    password: formData.get("password"),
  };
}

export async function signUpAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const parsed = credentialsSchema.safeParse(fieldsFrom(formData));
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid input." };
  }

  const supabase = await createServerSupabase();
  const origin = await getRequestOrigin();
  const { error } = await supabase.auth.signUp({
    email: parsed.data.email,
    password: parsed.data.password,
    options: { emailRedirectTo: `${origin}/auth/callback` },
  });
  if (error) return { ok: false, error: error.message };

  // Email verification required before sign-in grants access.
  return { ok: true };
}

export async function signInAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const parsed = credentialsSchema.safeParse(fieldsFrom(formData));
  if (!parsed.success) {
    return { ok: false, error: "Enter a valid email and password." };
  }

  const supabase = await createServerSupabase();
  const { data, error } = await supabase.auth.signInWithPassword({
    email: parsed.data.email,
    password: parsed.data.password,
  });
  if (error || !data.user) return { ok: false, error: "Invalid email or password." };

  // Route to the user's portal based on their role/membership, not the public
  // landing page. Platform admin -> /super-admin; else first active membership's
  // portal; else "/".
  const dest = await resolveLandingPath(data.user.id);
  redirect(dest);
}

export async function signOutAction(): Promise<void> {
  const supabase = await createServerSupabase();
  await supabase.auth.signOut();
  redirect("/login");
}

const resetRequestSchema = z.object({ email: emailSchema });

export async function requestPasswordResetAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const parsed = resetRequestSchema.safeParse({ email: formData.get("email") });
  // Always report success to avoid leaking which emails exist.
  if (!parsed.success) return { ok: true };

  const supabase = await createServerSupabase();
  const origin = await getRequestOrigin();
  await supabase.auth.resetPasswordForEmail(parsed.data.email, {
    redirectTo: `${origin}/auth/callback?next=/update-password`,
  });
  return { ok: true };
}

const updatePasswordSchema = z.object({ password: passwordSchema });

export async function updatePasswordAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const parsed = updatePasswordSchema.safeParse({ password: formData.get("password") });
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid password." };
  }

  // Requires an active recovery session established by /auth/callback.
  const supabase = await createServerSupabase();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { ok: false, error: "Your reset link has expired. Request a new one." };

  const { error } = await supabase.auth.updateUser({ password: parsed.data.password });
  if (error) return { ok: false, error: error.message };

  redirect("/");
}
