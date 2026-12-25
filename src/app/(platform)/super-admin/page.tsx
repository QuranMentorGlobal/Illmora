import { Building2, CheckCircle2, PauseCircle, Users } from "lucide-react";
import { guardPage } from "@/lib/auth/guard-page";
import { requirePlatformAdmin } from "@/lib/auth/guards";
import {
  getAcademyOverview,
  getRecentAudit,
  getPlatformAdmins,
} from "@/lib/tenancy/admin";
import { AppShell } from "@/components/admin/app-shell";
import type { NavItem } from "@/components/admin/sidebar-nav";
import {
  StatCard,
  Card,
  Badge,
  Avatar,
  TableShell,
  Th,
  Td,
  EmptyRow,
} from "@/components/admin/ui";
import { CreateAcademyForm, AcademyStatusForm } from "./_components/forms";

export const dynamic = "force-dynamic";

const NAV: NavItem[] = [
  { href: "/super-admin", label: "Dashboard", icon: "dashboard" },
];

const ICON = "h-[18px] w-[18px]";

function fmtDate(iso: string | null): string {
  if (!iso) return "—";
  const d = new Date(iso);
  return Number.isNaN(d.getTime())
    ? "—"
    : d.toISOString().replace("T", " ").slice(0, 16);
}

export default async function SuperAdminHome() {
  const user = await guardPage(() => requirePlatformAdmin());
  const [{ academies, stats }, audit, admins] = await Promise.all([
    getAcademyOverview(),
    getRecentAudit(20),
    getPlatformAdmins(),
  ]);

  return (
    <AppShell
      nav={NAV}
      user={{ email: user.email, roleLabel: "Platform owner" }}
      title="Platform overview"
      subtitle="Every academy on Illmora, at a glance."
    >
      <div className="space-y-8">
        <section className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          <StatCard
            label="Academies"
            value={stats.academies}
            icon={<Building2 className={ICON} />}
          />
          <StatCard
            label="Active"
            value={stats.activeAcademies}
            icon={<CheckCircle2 className={ICON} />}
          />
          <StatCard
            label="Suspended"
            value={stats.suspendedAcademies}
            icon={<PauseCircle className={ICON} />}
          />
          <StatCard
            label="Members"
            value={stats.members}
            icon={<Users className={ICON} />}
          />
        </section>

        <Card
          title="New academy"
          description="Create a tenant. It becomes active immediately."
        >
          <CreateAcademyForm />
        </Card>

        <Card title="Academies" description="Membership by role, and tenant status.">
          <TableShell
            head={
              <>
                <Th>Name</Th>
                <Th>Slug</Th>
                <Th>Status</Th>
                <Th align="right">Admins</Th>
                <Th align="right">Teachers</Th>
                <Th align="right">Students</Th>
                <Th align="right">Active</Th>
                <Th>Manage</Th>
              </>
            }
          >
            {academies.length === 0 ? (
              <EmptyRow colSpan={8}>No academies yet. Create one above.</EmptyRow>
            ) : (
              academies.map((a) => (
                <tr key={a.id} className="border-b border-line align-top last:border-0">
                  <Td className="text-ink">
                    <span className="flex items-center gap-3">
                      <Avatar label={a.name} />
                      <span className="font-medium">{a.name}</span>
                    </span>
                  </Td>
                  <Td className="text-muted">{a.slug}</Td>
                  <Td>
                    <Badge tone={a.status === "active" ? "green" : "red"}>
                      {a.status}
                    </Badge>
                  </Td>
                  <Td num className="text-ink">{a.counts.academy_admin}</Td>
                  <Td num className="text-ink">{a.counts.teacher}</Td>
                  <Td num className="text-ink">{a.counts.student}</Td>
                  <Td num className="text-ink">{a.counts.active}</Td>
                  <Td>
                    <AcademyStatusForm academyId={a.id} status={a.status} />
                  </Td>
                </tr>
              ))
            )}
          </TableShell>
        </Card>

        <div className="grid gap-8 lg:grid-cols-[1fr_1.4fr]">
          <Card title="Platform admins">
            {admins.length === 0 ? (
              <p className="text-sm text-muted">None.</p>
            ) : (
              <ul className="space-y-2 text-sm text-ink">
                {admins.map((p) => (
                  <li
                    key={p.userId}
                    className="rounded-lg border border-line bg-ivory/30 px-3 py-2 font-mono text-xs"
                  >
                    {p.email ?? p.userId}
                  </li>
                ))}
              </ul>
            )}
          </Card>

          <Card title="Recent activity" description="The audit log.">
            <TableShell
              head={
                <>
                  <Th>When</Th>
                  <Th>Actor</Th>
                  <Th>Action</Th>
                  <Th>Reason</Th>
                </>
              }
            >
              {audit.length === 0 ? (
                <EmptyRow colSpan={4}>No activity yet.</EmptyRow>
              ) : (
                audit.map((r) => (
                  <tr key={r.id} className="border-b border-line last:border-0">
                    <Td className="whitespace-nowrap text-muted">
                      {fmtDate(r.createdAt)}
                    </Td>
                    <Td className="text-ink">{r.actorEmail ?? r.actorUserId}</Td>
                    <Td className="text-ink">{r.action}</Td>
                    <Td className="text-muted">{r.reason ?? "—"}</Td>
                  </tr>
                ))
              )}
            </TableShell>
          </Card>
        </div>
      </div>
    </AppShell>
  );
}
