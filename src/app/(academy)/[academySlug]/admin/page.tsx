import { Users, GraduationCap, UserCircle, MailPlus } from "lucide-react";
import { guardPage } from "@/lib/auth/guard-page";
import { requireRole } from "@/lib/auth/guards";
import { getAcademyMembers, getPendingInvitations } from "@/lib/tenancy/members";
import type { MemberRole } from "@/lib/auth/access";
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
import {
  InviteForm,
  MemberRoleForm,
  MemberStatusForm,
  CancelInviteForm,
} from "./_components/forms";

export const dynamic = "force-dynamic";

const ICON = "h-[18px] w-[18px]";

const ROLE_LABELS: Record<MemberRole, string> = {
  academy_admin: "Admin",
  teacher: "Teacher",
  student: "Student",
};

function fmtDate(iso: string | null): string {
  if (!iso) return "—";
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? "—" : d.toISOString().slice(0, 10);
}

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

  const nav: NavItem[] = [
    { href: `/${academySlug}/admin`, label: "Members", icon: "members" },
  ];

  return (
    <AppShell
      nav={nav}
      user={{ email: ctx.user.email, roleLabel: "Academy admin" }}
      title={ctx.academy.name}
      subtitle={`Manage members and invitations · ${ctx.academy.slug}`}
    >
      <div className="space-y-8">
        <section className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          <StatCard label="Admins" value={counts.admins} icon={<Users className={ICON} />} />
          <StatCard
            label="Teachers"
            value={counts.teachers}
            icon={<GraduationCap className={ICON} />}
          />
          <StatCard
            label="Students"
            value={counts.students}
            icon={<UserCircle className={ICON} />}
          />
          <StatCard
            label="Pending invites"
            value={counts.pending}
            icon={<MailPlus className={ICON} />}
          />
        </section>

        <Card
          title="Invite a member"
          description="They sign in with this email, open the link, and join the academy."
        >
          <InviteForm slug={academySlug} />
        </Card>

        <Card title="Members" description="Roles and access for everyone in this academy.">
          <TableShell
            head={
              <>
                <Th>Member</Th>
                <Th>Role</Th>
                <Th>Status</Th>
                <Th>Change role</Th>
                <Th>Access</Th>
              </>
            }
          >
            {members.length === 0 ? (
              <EmptyRow colSpan={5}>No members yet. Invite someone above.</EmptyRow>
            ) : (
              members.map((m) => {
                const isSelf = m.userId === ctx.user.id;
                return (
                  <tr key={m.id} className="border-b border-line align-top last:border-0">
                    <Td className="text-ink">
                      <span className="flex items-center gap-3">
                        <Avatar label={m.email ?? m.userId} />
                        <span className="min-w-0">
                          <span className="font-medium">{m.email ?? m.userId}</span>
                          {isSelf ? (
                            <span className="ml-2 align-middle">
                              <Badge tone="muted">you</Badge>
                            </span>
                          ) : null}
                        </span>
                      </span>
                    </Td>
                    <Td className="text-ink">{ROLE_LABELS[m.role]}</Td>
                    <Td>
                      <Badge
                        tone={
                          m.status === "active"
                            ? "green"
                            : m.status === "invited"
                              ? "gold"
                              : "red"
                        }
                      >
                        {m.status}
                      </Badge>
                    </Td>
                    <Td>
                      {isSelf ? (
                        <span className="text-xs text-muted">—</span>
                      ) : (
                        <MemberRoleForm slug={academySlug} membershipId={m.id} role={m.role} />
                      )}
                    </Td>
                    <Td>
                      {isSelf ? (
                        <span className="text-xs text-muted">—</span>
                      ) : (
                        <MemberStatusForm
                          slug={academySlug}
                          membershipId={m.id}
                          status={m.status}
                        />
                      )}
                    </Td>
                  </tr>
                );
              })
            )}
          </TableShell>
        </Card>

        <Card title="Pending invites" description="Invitations not yet accepted.">
          <TableShell
            head={
              <>
                <Th>Email</Th>
                <Th>Role</Th>
                <Th>Expires</Th>
                <Th />
              </>
            }
          >
            {invites.length === 0 ? (
              <EmptyRow colSpan={4}>No pending invites.</EmptyRow>
            ) : (
              invites.map((inv) => (
                <tr key={inv.id} className="border-b border-line last:border-0">
                  <Td className="text-ink">{inv.email}</Td>
                  <Td className="text-ink">
                    {ROLE_LABELS[inv.role as MemberRole] ?? inv.role}
                  </Td>
                  <Td className="text-muted">{fmtDate(inv.expiresAt)}</Td>
                  <Td>
                    <CancelInviteForm slug={academySlug} inviteId={inv.id} />
                  </Td>
                </tr>
              ))
            )}
          </TableShell>
        </Card>
      </div>
    </AppShell>
  );
}
