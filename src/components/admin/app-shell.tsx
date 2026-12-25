import Link from "next/link";
import { LogOut } from "lucide-react";
import { Logo } from "@/components/logo";
import { SidebarNav, type NavItem } from "./sidebar-nav";

// Shared branded shell for the authenticated portals (super-admin, academy
// admin, teacher, student). Dark-green sidebar + cream content, matching the
// marketing brand. Server component; nav active-state lives in SidebarNav.
export function AppShell({
  nav,
  user,
  title,
  subtitle,
  actions,
  children,
}: {
  nav: NavItem[];
  user: { email: string | null; roleLabel: string };
  title: string;
  subtitle?: string;
  actions?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-cream lg:grid lg:grid-cols-[264px_1fr]">
      {/* Desktop sidebar */}
      <aside className="sticky top-0 hidden h-screen flex-col bg-gradient-to-b from-green-950 to-green-900 text-cream lg:flex">
        <div className="flex h-16 items-center border-b border-white/10 px-5">
          <Link href="/" aria-label="Illmora home">
            <Logo light />
          </Link>
        </div>
        <div className="flex-1 overflow-y-auto p-4">
          <p className="px-3 pb-2 text-[11px] font-semibold uppercase tracking-wider text-green-100/40">
            Menu
          </p>
          <SidebarNav items={nav} />
        </div>
        <div className="border-t border-white/10 p-4">
          <div className="mb-3 flex items-center gap-3 px-1">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gold-500/20 text-sm font-semibold text-gold-400 ring-1 ring-gold-500/40">
              {(user.email?.trim()[0] ?? "A").toUpperCase()}
            </span>
            <div className="min-w-0">
              <div className="truncate text-sm text-cream">{user.email ?? "Account"}</div>
              <div className="text-xs text-green-100/60">{user.roleLabel}</div>
            </div>
          </div>
          <Link
            href="/logout"
            prefetch={false}
            className="flex items-center gap-2 rounded-xl px-3 py-2 text-sm text-green-100/80 transition hover:bg-white/5 hover:text-cream"
          >
            <LogOut className="h-[18px] w-[18px]" />
            Log out
          </Link>
        </div>
      </aside>

      <div className="flex min-w-0 flex-col">
        {/* Mobile top bar */}
        <div className="flex items-center justify-between bg-gradient-to-r from-green-950 to-green-900 px-4 py-3 text-cream lg:hidden">
          <Link href="/" aria-label="Illmora home">
            <Logo light />
          </Link>
          <Link
            href="/logout"
            prefetch={false}
            className="rounded-full border border-white/20 px-3 py-1.5 text-sm"
          >
            Log out
          </Link>
        </div>
        {/* Mobile nav strip */}
        <div className="bg-green-900 px-3 pb-3 text-cream lg:hidden">
          <SidebarNav items={nav} horizontal />
        </div>

        <main className="mx-auto w-full max-w-6xl flex-1 px-5 py-8 sm:px-8">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <div>
              <h1 className="font-display text-3xl text-green-900 sm:text-4xl">
                {title}
              </h1>
              {subtitle ? (
                <p className="mt-1 text-sm text-muted">{subtitle}</p>
              ) : null}
            </div>
            {actions ? <div className="flex items-center gap-2">{actions}</div> : null}
          </div>
          {children}
        </main>
      </div>
    </div>
  );
}
