import { serviceClient } from "./helpers/supabase-admin";
import { readState } from "./helpers/state";

// Removes everything global-setup created. Deleting the academy should cascade
// to its child rows if FKs are ON DELETE CASCADE.
// VERIFY AGAINST DB: FK cascade from academies -> child tables. If not cascading,
// delete child rows here first.
export default async function globalTeardown() {
  let state;
  try {
    state = readState();
  } catch {
    return; // nothing seeded
  }

  const svc = serviceClient();

  const userIds = [
    ...Object.values(state.academies.A.users).map((u) => u.userId),
    ...Object.values(state.academies.B.users).map((u) => u.userId),
    state.superAdmin.userId,
    state.dualUser.userId,
    state.disabledUser.userId,
  ];

  // Memberships / platform_admins reference users; remove academies first, then
  // the auth users.
  await svc.from("platform_admins").delete().eq("user_id", state.superAdmin.userId);
  await svc.from("academies").delete().eq("id", state.academies.A.id);
  await svc.from("academies").delete().eq("id", state.academies.B.id);

  for (const id of userIds) {
    try {
      await svc.auth.admin.deleteUser(id);
    } catch {
      /* best effort */
    }
  }
}
