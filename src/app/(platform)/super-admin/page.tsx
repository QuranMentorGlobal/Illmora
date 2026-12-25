import Link from "next/link";
import { guardPage } from "@/lib/auth/guard-page";
import { requirePlatformAdmin } from "@/lib/auth/guards";
import {
  getAcademyOverview,
  getRecentAudit,
  getPlatformAdmins,
} from "@/lib/tenancy/admin";
import { CreateAcademyForm, AcademyStatusForm } from "./_components/forms";

export const dynamic = "force-dynamic";

function StatCard({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-xl border border-line bg-white p-4">
      <div className="font-display text-3xl text-green-900">{value}</div>
      <div className="text-sm text-muted">{label}</div>
    </div>
  );
}

function StatusBadge({ status }: { status: "active" | "suspended" }) {
  const cls =
    status === "active"
      ? "bg-green-100 text-green-800"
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
  return Number.isNaN(d.getTime()) ? "—" : d.toISOString().replace("T", " ").slice(0, 16);
}

// Super Admin portal (SPEC §2, §3). Platform-wide oversight: academies with
// membership counts, create / suspend / activate (audited), platform admins and
// the recent audit log. All data is resolved server-side via the service client.
export default async function SuperAdminHome() {
  const user = await guardPage(() => requirePlatformAdmin());
  const [{ academies, stats }, audit, admins] = await Promise.all([
    getAcademyOverview(),
    getRecentAudit(20),
    getPlatformAdmins(),
  ]);

  return (
    <main className="mx-auto max-w-6xl space-y-10 p-6 sm:p-8">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-3xl text-green-900">Super Admin</h1>
          <p className="text-sm text-muted">
            Signed in as {user.email ?? user.id}
          </p>
        </div>
        <Link
          href="/logout"
          className="rounded-lg border border-line px-3 py-2 text-sm text-ink transition hover:bg-ivory"
          prefetch={false}
        >
          Log out
        </Link>
      </header>

      <section className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <StatCard label="Academies" value={stats.academies} />
        <StatCard label="Active" value={stats.activeAcademies} />
        <StatCard label="Suspended" value={stats.suspendedAcademies} />
        <StatCard label="Members" value={stats.members} />
      </section>

      <section className="space-y-3">
        <h2 className="font-display text-xl text-green-900">New academy</h2>
        <div className="rounded-xl border border-line bg-white p-4">
          <CreateAcademyForm />
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="font-display text-xl text-green-900">Academies</h2>
        <div className="overflow-x-auto rounded-xl border border-line bg-white">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-line text-muted">
              <tr>
                <th className="p-3 font-medium">Name</th>
                <th className="p-3 font-medium">Slug</th>
                <th className="p-3 font-medium">Status</th>
                <th className="p-3 font-medium">Admins</th>
                <th className="p-3 font-medium">Teachers</th>
                <th className="p-3 font-medium">Students</th>
                <th className="p-3 font-medium">Active</th>
                <th className="p-3 font-medium">Manage</th>
              </tr>
            </thead>
            <tbody>
              {academies.length === 0 ? (
                <tr>
                  <td className="p-3 text-muted" colSpan={8}>
                    No academies yet. Create one above.
                  </td>
                </tr>
              ) : (
                academies.map((a) => (
                  <tr key={a.id} className="border-b border-line last:border-0">
                    <td className="p-3 text-ink">{a.name}</td>
                    <td className="p-3 text-muted">{a.slug}</td>
                    <td className="p-3">
                      <StatusBadge status={a.status} />
                    </td>
                    <td className="p-3 text-ink">{a.counts.academy_admin}</td>
                    <td className="p-3 text-ink">{a.counts.teacher}</td>
                    <td className="p-3 text-ink">{a.counts.student}</td>
                    <td className="p-3 text-ink">{a.counts.active}</td>
                    <td className="p-3">
                      <AcademyStatusForm academyId={a.id} status={a.status} />
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="font-display text-xl text-green-900">Platform admins</h2>
        <div className="rounded-xl border border-line bg-white p-4">
          {admins.length === 0 ? (
            <p className="text-sm text-muted">None.</p>
          ) : (
            <ul className="space-y-1 text-sm text-ink">
              {admins.map((p) => (
                <li key={p.userId} className="font-mono">
                  {p.email ?? p.userId}
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="font-display text-xl text-green-900">Recent activity</h2>
        <div className="overflow-x-auto rounded-xl border border-line bg-white">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-line text-muted">
              <tr>
                <th className="p-3 font-medium">When</th>
                <th className="p-3 font-medium">Actor</th>
                <th className="p-3 font-medium">Action</th>
                <th className="p-3 font-medium">Target</th>
                <th className="p-3 font-medium">Reason</th>
              </tr>
            </thead>
            <tbody>
              {audit.length === 0 ? (
                <tr>
                  <td className="p-3 text-muted" colSpan={5}>
                    No activity yet.
                  </td>
                </tr>
              ) : (
                audit.map((r) => (
                  <tr key={r.id} className="border-b border-line last:border-0">
                    <td className="p-3 text-muted">{fmtDate(r.createdAt)}</td>
                    <td className="p-3 text-ink">{r.actorEmail ?? r.actorUserId}</td>
                    <td className="p-3 text-ink">{r.action}</td>
                    <td className="p-3 text-muted">{r.target}</td>
                    <td className="p-3 text-muted">{r.reason ?? "—"}</td>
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
