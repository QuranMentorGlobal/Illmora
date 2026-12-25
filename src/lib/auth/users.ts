import "server-only";
import { createServiceClient } from "@/lib/supabase/service";

// Maps user ids -> email for display. SERVER-ONLY. Resolves against auth.users
// via the admin API; the app never queries auth.users directly.
// NOTE (scale): reads the first page of auth users. Fine for Phase 1; paginate
// if the user base grows past perPage.
export async function getUserEmailMap(userIds: string[]): Promise<Map<string, string>> {
  const wanted = new Set(userIds.filter(Boolean));
  const map = new Map<string, string>();
  if (wanted.size === 0) return map;

  const service = createServiceClient();
  const { data, error } = await service.auth.admin.listUsers({ page: 1, perPage: 1000 });
  if (error || !data) return map;
  for (const u of data.users) {
    if (u.email && wanted.has(u.id)) map.set(u.id, u.email);
  }
  return map;
}
