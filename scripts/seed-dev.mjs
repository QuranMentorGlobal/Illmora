// Dev-only seed: creates one academy and one confirmed user per role so you can
// sign in and click through the role-gated shells (SPEC §2). NOT for production.
//
// Run:  npm run seed:dev
// Reads: NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY,
//        SUPABASE_SERVICE_ROLE_KEY   (from your shell or .env.local via your own loader)
//
// Safety: refuses to run unless SEED_CONFIRM=yes, and refuses if the URL equals
// PROD_SUPABASE_URL. Prints the demo credentials (dev only — do not use real ones).
//
// VERIFY AGAINST DB: columns used below for academies / academy_members /
// platform_admins. Adjust if your applied schema differs.
import { createClient } from "@supabase/supabase-js";

const url = (process.env.NEXT_PUBLIC_SUPABASE_URL ?? "").replace(/\/$/, "");
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY ?? "";
const prod = (process.env.PROD_SUPABASE_URL ?? "").replace(/\/$/, "");

function fail(msg) {
  console.error(`[seed:dev] ${msg}`);
  process.exit(1);
}

if (!url || !anonKey || !serviceKey) {
  fail("Set NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY and SUPABASE_SERVICE_ROLE_KEY.");
}
if (process.env.SEED_CONFIRM !== "yes") {
  fail('Refusing to run without confirmation. Re-run with SEED_CONFIRM=yes (dev projects only).');
}
if (prod && prod === url) {
  fail("Refusing: target URL equals PROD_SUPABASE_URL.");
}

const SLUG = process.env.SEED_SLUG ?? "demo";
const PASSWORD = process.env.SEED_PASSWORD ?? "Demo-Passw0rd!";
const ROLES = ["academy_admin", "teacher", "student"];

const svc = createClient(url, serviceKey, {
  auth: { autoRefreshToken: false, persistSession: false },
});

async function ensureUser(email) {
  // Create a confirmed user; if it already exists, look it up.
  const created = await svc.auth.admin.createUser({
    email,
    password: PASSWORD,
    email_confirm: true,
  });
  if (created.data?.user) return created.data.user.id;

  // Already exists — find it by paging the user list.
  const { data } = await svc.auth.admin.listUsers({ page: 1, perPage: 200 });
  const found = data?.users?.find((u) => u.email?.toLowerCase() === email.toLowerCase());
  if (!found) throw new Error(`could not create or find user ${email}: ${created.error?.message}`);
  return found.id;
}

async function main() {
  console.log(`[seed:dev] target: ${url}`);

  // Academy
  const { data: existing } = await svc
    .from("academies")
    .select("id, slug")
    .eq("slug", SLUG)
    .maybeSingle();

  let academyId = existing?.id;
  if (!academyId) {
    const { data, error } = await svc
      .from("academies")
      .insert({
        slug: SLUG,
        name: `Demo Academy (${SLUG})`,
        timezone: "Europe/London",
        status: "active",
        default_class_minutes: 30,
      })
      .select("id")
      .single();
    if (error) throw new Error(`create academy failed: ${error.message}`);
    academyId = data.id;
  }
  console.log(`[seed:dev] academy "${SLUG}" -> ${academyId}`);

  // One user per role + membership
  const creds = [];
  for (const role of ROLES) {
    const email = `${role}@${SLUG}.illmora.test`;
    const userId = await ensureUser(email);
    const { error } = await svc
      .from("academy_members")
      .upsert(
        { academy_id: academyId, user_id: userId, role, status: "active" },
        { onConflict: "academy_id,user_id" },
      );
    if (error) throw new Error(`membership ${role} failed: ${error.message}`);
    creds.push({ role, email });
  }

  // A platform super admin
  const superEmail = `super-admin@illmora.test`;
  const superId = await ensureUser(superEmail);
  const { error: paErr } = await svc
    .from("platform_admins")
    .upsert({ user_id: superId }, { onConflict: "user_id" });
  if (paErr) throw new Error(`platform_admins failed: ${paErr.message}`);
  creds.push({ role: "super_admin", email: superEmail });

  console.log("\n[seed:dev] done. Sign in with these (password for all):");
  console.log(`  password: ${PASSWORD}\n`);
  for (const c of creds) {
    const path =
      c.role === "super_admin"
        ? "/super-admin"
        : `/${SLUG}/${c.role === "academy_admin" ? "admin" : c.role}`;
    console.log(`  ${c.role.padEnd(14)} ${c.email.padEnd(34)} -> ${path}`);
  }
  console.log("");
}

main().catch((err) => {
  console.error("[seed:dev] failed:", err.message ?? err);
  process.exit(1);
});
