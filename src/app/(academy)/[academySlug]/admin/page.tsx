import Link from "next/link";
import { guardPage } from "@/lib/auth/guard-page";
import { requireRole } from "@/lib/auth/guards";
import { getAcademyMembers, getPendingInvitations } from "@/lib/tenancy/members";
import type { MemberRole, MemberStatus } from "@/lib/auth/access";
import {
  InviteForm,
  MemberRoleForm,
  MemberStatusForm,
  CancelInviteForm,
} from "./_components/forms";

export const dynamic = "force-dynamic";

const ROLE_LABELS: Record<MemberRole, string> = {
  academy_admin: "Admin",
  teacher: "Teacher",
  student: "Student",
};

function StatCard({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-xl border border-line bg-white p-4">
      <div className="font-display text-3xl text-green-900">{value}</div>
      <div className="text-sm text-muted">{label}</div>
    </div>
  );
}

function StatusBadge({ status }: { status: MemberStatus }) {
  const cls =
    status === "active"
      ? "bg-green-100 text-green-800"
      : status === "invited"
        ? "bg-gold-100 text-gold-600"
        : "bg-red-50 text-red-700";
  return (
    <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${cls}`}>
      {status}
    </span>
  );
}

function fmtDate(iso: string | null): string {
  if (!iso) return "—";
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? "—" : d.toISOString().slice(0, 10);
}

// Admin portal (SPEC §2, §3). Academy-scoped member management: invite by link,
// change role, enable/disable members, cancel pending invites. Guarded by an
// active academy_admin membership; every mutation re-verifies server-side.
export default async function AcademyAdminHome({
  params,
}: {
  params: Promise<{ academySlug: string }>;
}) {
  const { academySlug } = await params;
  const ctx = await guardPage(() => requireRole(academySlug, ["academy_admin"]));

  const [members, invites] = await Promise.all([
    getAcademyMembers(ctx.academy.id),
    getPendingInvitations(ctx.academy.id),
  ]);

  const counts = {
    admins: members.filter((m) => m.role === "academy_admin").length,
    teachers: members.filter((m) => m.role === "teacher").length,
    students: members.filter((m) => m.role === "student").length,
    pending: invites.length,
  };

  return (
    <main className="mx-auto max-w-5xl space-y-10 p-6 sm:p-8">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-3xl text-green-900">{ctx.academy.name}</h1>
          <p className="text-sm text-muted">Admin · {ctx.user.email ?? ctx.user.id}</p>
        </div>
        <Link
          href="/logout"
          prefetch={false}
          className="rounded-lg border border-line px-3 py-2 text-sm text-ink transition hover:bg-ivory"
        >
          Log out
        </Link>
      </header>

      <section className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <StatCard label="Admins" value={counts.admins} />
        <StatCard label="Teachers" value={counts.teachers} />
        <StatCard label="Students" value={counts.students} />
        <StatCard label="Pending invites" value={counts.pending} />
      </section>

      <section className="space-y-3">
        <h2 className="font-display text-xl text-green-900">Invite a member</h2>
        <div className="rounded-xl border border-line bg-white p-4">
          <InviteForm slug={academySlug} />
          <p className="mt-2 text-xs text-muted">
            Share the generated link with the person. They sign in with this email,
            open the link, and join the academy.
          </p>
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="font-display text-xl text-green-900">Members</h2>
        <div className="overflow-x-auto rounded-xl border border-line bg-white">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-line text-muted">
              <tr>
                <th className="p-3 font-medium">Member</th>
                <th className="p-3 font-medium">Role</th>
                <th className="p-3 font-medium">Status</th>
                <th className="p-3 font-medium">Change role</th>
                <th className="p-3 font-medium">Access</th>
              </tr>
            </thead>
            <tbody>
              {members.length === 0 ? (
                <tr>
                  <td className="p-3 text-muted" colSpan={5}>
                    No members yet. Invite someone above.
                  </td>
                </tr>
              ) : (
                members.map((m) => {
                  const isSelf = m.userId === ctx.user.id;
                  return (
                    <tr key={m.id} className="border-b border-line last:border-0 align-top">
                      <td className="p-3 text-ink">
                        {m.email ?? m.userId}
                        {isSelf ? (
                          <span className="ml-2 rounded-full bg-ivory px-2 py-0.5 text-xs text-muted">
                            you
                          </span>
                        ) : null}
                      </td>
                      <td className="p-3 text-ink">{ROLE_LABELS[m.role]}</td>
                      <td className="p-3">
                        <StatusBadge status={m.status} />
                      </td>
                      <td className="p-3">
                        {isSelf ? (
                          <span className="text-xs text-muted">—</span>
                        ) : (
                          <MemberRoleForm
                            slug={academySlug}
                            membershipId={m.id}
                            role={m.role}
                          />
                        )}
                      </td>
                      <td className="p-3">
                        {isSelf ? (
                          <span className="text-xs text-muted">—</span>
                        ) : (
                          <MemberStatusForm
                            slug={academySlug}
                            membershipId={m.id}
                            status={m.status}
                          />
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="font-display text-xl text-green-900">Pending invites</h2>
        <div className="overflow-x-auto rounded-xl border border-line bg-white">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-line text-muted">
              <tr>
                <th className="p-3 font-medium">Email</th>
                <th className="p-3 font-medium">Role</th>
                <th className="p-3 font-medium">Expires</th>
                <th className="p-3 font-medium"></th>
              </tr>
            </thead>
            <tbody>
              {invites.length === 0 ? (
                <tr>
                  <td className="p-3 text-muted" colSpan={4}>
                    No pending invites.
                  </td>
                </tr>
              ) : (
                invites.map((inv) => (
                  <tr key={inv.id} className="border-b border-line last:border-0">
                    <td className="p-3 text-ink">{inv.email}</td>
                    <td className="p-3 text-ink">
                      {ROLE_LABELS[inv.role as MemberRole] ?? inv.role}
                    </td>
                    <td className="p-3 text-muted">{fmtDate(inv.expiresAt)}</td>
                    <td className="p-3">
                      <CancelInviteForm slug={academySlug} inviteId={inv.id} />
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
    </main>
  );
}
