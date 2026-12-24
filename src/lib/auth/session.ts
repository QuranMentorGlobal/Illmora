import { createServerSupabase } from "@/lib/supabase/server";

export type SessionUser = {
  id: string;
  email: string | null;
  emailVerified: boolean;
};

// Returns the signed-in user, or null. Uses getUser() (not getSession()) so the
// token is verified against Supabase Auth rather than trusted from the cookie.
export async function getSessionUser(): Promise<SessionUser | null> {
  const supabase = await createServerSupabase();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return null;
  return {
    id: user.id,
    email: user.email ?? null,
    // VERIFY AGAINST DB: auth.users.email_confirmed_at drives this.
    emailVerified: Boolean(user.email_confirmed_at ?? user.confirmed_at),
  };
}

// Convenience: throws if there is no signed-in user. Guards build on this.
export async function requireSessionUser(): Promise<SessionUser> {
  const user = await getSessionUser();
  if (!user) {
    const err = new Error("Not authenticated") as Error & { code?: string };
    err.code = "unauthenticated";
    throw err;
  }
  return user;
}
