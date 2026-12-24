import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type { Role } from "./state";

// Service-role + anon clients for the TEST project only. Guarded against prod.

export function assertTestProject(): { url: string; anonKey: string; serviceKey: string } {
  const url = (process.env.TEST_SUPABASE_URL ?? "").replace(/\/$/, "");
  const anonKey = process.env.TEST_SUPABASE_ANON_KEY ?? "";
  const serviceKey = process.env.TEST_SUPABASE_SERVICE_ROLE_KEY ?? "";

  if (!url || !anonKey || !serviceKey) {
    throw new Error(
      "Cross-tenant e2e suite needs TEST_SUPABASE_URL, TEST_SUPABASE_ANON_KEY and " +
        "TEST_SUPABASE_SERVICE_ROLE_KEY pointing at a SEPARATE test project.",
    );
  }

  // Safety interlock (SPEC §6.1 / step 1): never run against production.
  const prod = (process.env.PROD_SUPABASE_URL ?? "").replace(/\/$/, "");
  if (prod && prod === url) {
    throw new Error(
      "Refusing to run: TEST_SUPABASE_URL equals PROD_SUPABASE_URL. Use a separate test project.",
    );
  }
  return { url, anonKey, serviceKey };
}

export function serviceClient(): SupabaseClient {
  const { url, serviceKey } = assertTestProject();
  return createClient(url, serviceKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
}

export function anonClient(): SupabaseClient {
  const { url, anonKey } = assertTestProject();
  return createClient(url, anonKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
}

// Create (or reset) a confirmed user and return its id.
export async function createConfirmedUser(email: string, password: string): Promise<string> {
  const svc = serviceClient();
  const { data, error } = await svc.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
  });
  if (error || !data.user) {
    throw new Error(`createUser failed for ${email}: ${error?.message ?? "no user"}`);
  }
  return data.user.id;
}

export async function signInJwt(email: string, password: string): Promise<string> {
  const { data, error } = await anonClient().auth.signInWithPassword({ email, password });
  if (error || !data.session) {
    throw new Error(`signIn failed for ${email}: ${error?.message ?? "no session"}`);
  }
  return data.session.access_token;
}

export const ROLES: Role[] = ["academy_admin", "teacher", "student"];
