import { guardPage } from "@/lib/auth/guard-page";
import { requirePlatformAdmin } from "@/lib/auth/guards";

export const dynamic = "force-dynamic";

// Placeholder shell (SPEC §2). Guarded, renders the role name only. No features.
export default async function SuperAdminHome() {
  await guardPage(() => requirePlatformAdmin());
  return <main className="p-8 font-display text-2xl text-green-900">super_admin</main>;
}
