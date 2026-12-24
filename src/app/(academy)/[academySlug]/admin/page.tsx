import { guardPage } from "@/lib/auth/guard-page";
import { requireRole } from "@/lib/auth/guards";

export const dynamic = "force-dynamic";

// Placeholder shell (SPEC §2). Guarded by role, renders the role name only.
export default async function AcademyAdminHome({
  params,
}: {
  params: Promise<{ academySlug: string }>;
}) {
  const { academySlug } = await params;
  await guardPage(() => requireRole(academySlug, ["academy_admin"]));
  return <main className="p-8 font-display text-2xl text-green-900">academy_admin</main>;
}
