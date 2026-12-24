import {
  assertTestProject,
  createConfirmedUser,
  serviceClient,
  signInJwt,
  ROLES,
} from "./helpers/supabase-admin";
import {
  writeState,
  type E2EState,
  type Role,
  type SeededAcademy,
  type SeededUser,
} from "./helpers/state";

// Seeds two academies (A, B) and one user per role in each, through the service
// role (SPEC §9). Refuses to run unless a separate TEST project is configured.
//
// VERIFY AGAINST DB: columns used below for academies / academy_members /
// platform_admins / courses. Adjust if the applied schema differs.

const PASSWORD = "Test-Passw0rd!";
const RUN = Date.now().toString(36);

async function seedAcademy(key: "A" | "B"): Promise<SeededAcademy> {
  const svc = serviceClient();
  const slug = `e2e-${key.toLowerCase()}-${RUN}`;

  const { data: academy, error } = await svc
    .from("academies")
    .insert({
      slug,
      name: `E2E Academy ${key}`,
      timezone: key === "A" ? "Europe/London" : "Asia/Karachi",
      status: "active",
      default_class_minutes: 30,
    })
    .select("id, slug")
    .single();
  if (error || !academy) throw new Error(`seed academy ${key} failed: ${error?.message}`);

  const users = {} as Record<Role, SeededUser>;
  for (const role of ROLES) {
    const email = `e2e+${key.toLowerCase()}-${role}-${RUN}@illmora.test`;
    const userId = await createConfirmedUser(email, PASSWORD);

    const { error: memErr } = await svc.from("academy_members").insert({
      academy_id: academy.id,
      user_id: userId,
      role,
      status: "active",
    });
    if (memErr) throw new Error(`seed member ${key}/${role} failed: ${memErr.message}`);

    const jwt = await signInJwt(email, PASSWORD);
    users[role] = { role, email, password: PASSWORD, userId, jwt };
  }

  // A sample course so cross-tenant reads have real rows to (fail to) see.
  const { data: course } = await svc
    .from("courses")
    .insert({
      academy_id: academy.id,
      name: `E2E Course ${key}`,
      category: "quran",
    })
    .select("id")
    .single();

  return { key, id: academy.id, slug, users, sampleCourseId: course?.id ?? null };
}

async function seedSuperAdmin() {
  const svc = serviceClient();
  const email = `e2e+superadmin-${RUN}@illmora.test`;
  const userId = await createConfirmedUser(email, PASSWORD);
  const { error } = await svc.from("platform_admins").insert({ user_id: userId });
  if (error) throw new Error(`seed super admin failed: ${error.message}`);
  const jwt = await signInJwt(email, PASSWORD);
  return { userId, email, password: PASSWORD, jwt };
}

async function seedDisabledUser(academyAId: string) {
  const svc = serviceClient();
  const email = `e2e+disabled-${RUN}@illmora.test`;
  const userId = await createConfirmedUser(email, PASSWORD);
  const { error } = await svc
    .from("academy_members")
    .insert({ academy_id: academyAId, user_id: userId, role: "teacher", status: "disabled" });
  if (error) throw new Error(`seed disabled user failed: ${error.message}`);
  const jwt = await signInJwt(email, PASSWORD);
  return { email, password: PASSWORD, userId, jwt, academyId: academyAId };
}

async function seedDualUser(academyAId: string, academyBId: string) {
  const svc = serviceClient();
  const email = `e2e+dual-${RUN}@illmora.test`;
  const userId = await createConfirmedUser(email, PASSWORD);

  const { error: e1 } = await svc
    .from("academy_members")
    .insert({ academy_id: academyAId, user_id: userId, role: "teacher", status: "active" });
  const { error: e2 } = await svc
    .from("academy_members")
    .insert({ academy_id: academyBId, user_id: userId, role: "student", status: "active" });
  if (e1 || e2) throw new Error(`seed dual user failed: ${e1?.message ?? e2?.message}`);

  const jwt = await signInJwt(email, PASSWORD);
  return {
    email,
    password: PASSWORD,
    userId,
    jwt,
    teacherInAcademyId: academyAId,
    studentInAcademyId: academyBId,
  };
}

export default async function globalSetup() {
  assertTestProject(); // throws if TEST project is missing or equals prod

  const A = await seedAcademy("A");
  const B = await seedAcademy("B");
  const superAdmin = await seedSuperAdmin();
  const dualUser = await seedDualUser(A.id, B.id);
  const disabledUser = await seedDisabledUser(A.id);

  const state: E2EState = { academies: { A, B }, superAdmin, dualUser, disabledUser };
  writeState(state);
}
