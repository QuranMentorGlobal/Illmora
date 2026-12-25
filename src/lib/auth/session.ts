import { createServerSupabase } from "@/lib/supabase/server";
import { GuardError } from "@/lib/auth/errors";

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
    // Must be a GuardError so guard-page.ts maps it to a /login redirect.
    // A plain Error here falls through guardPage and surfaces as a 500.
    throw new GuardError("unauthenticated");
  }
  return user;
}
