"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Building2,
  Users,
  GraduationCap,
  UserCircle,
  ScrollText,
  CalendarDays,
  BookOpen,
  type LucideIcon,
} from "lucide-react";

const ICONS = {
  dashboard: LayoutDashboard,
  academies: Building2,
  members: Users,
  teacher: GraduationCap,
  student: UserCircle,
  audit: ScrollText,
  schedule: CalendarDays,
  classes: BookOpen,
} satisfies Record<string, LucideIcon>;

export type NavItem = {
  href: string;
  label: string;
  icon: keyof typeof ICONS;
};

export function SidebarNav({
  items,
  horizontal = false,
}: {
  items: NavItem[];
  horizontal?: boolean;
}) {
  const pathname = usePathname();

  return (
    <nav className={horizontal ? "flex gap-2 overflow-x-auto" : "space-y-1"}>
      {items.map((item) => {
        const Icon = ICONS[item.icon];
        const active =
          pathname === item.href || pathname.startsWith(`${item.href}/`);
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={active ? "page" : undefined}
            className={[
              "group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition",
              horizontal ? "whitespace-nowrap" : "",
              active
                ? "bg-green-800/80 text-cream shadow-sm ring-1 ring-inset ring-gold-500/30"
                : "text-green-100/70 hover:bg-white/5 hover:text-cream",
            ].join(" ")}
          >
            <Icon
              className={[
                "h-[18px] w-[18px] shrink-0 transition",
                active ? "text-gold-400" : "text-green-100/60 group-hover:text-gold-400",
              ].join(" ")}
            />
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
