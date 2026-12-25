import type { ReactNode } from "react";

// Shared presentational primitives for the admin portals. Server components.

export function StatCard({
  label,
  value,
  icon,
}: {
  label: string;
  value: number | string;
  icon?: ReactNode;
}) {
  return (
    <div className="group rounded-2xl border border-line bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-green-100 hover:shadow-md">
      <div className="flex items-center justify-between gap-2">
        <span className="text-sm font-medium text-muted">{label}</span>
        {icon ? (
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gold-100 text-gold-600 transition group-hover:bg-gold-500/20">
            {icon}
          </span>
        ) : null}
      </div>
      <div className="mt-3 font-display text-4xl tabular-nums text-green-900">
        {value}
      </div>
    </div>
  );
}

export function Card({
  id,
  title,
  description,
  actions,
  children,
}: {
  id?: string;
  title?: string;
  description?: string;
  actions?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section
      id={id}
      className="rounded-2xl border border-line bg-white p-6 shadow-sm"
    >
      {title ? (
        <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="font-display text-xl text-green-900">{title}</h2>
            {description ? (
              <p className="mt-1 text-sm text-muted">{description}</p>
            ) : null}
          </div>
          {actions}
        </div>
      ) : null}
      {children}
    </section>
  );
}

export function Badge({
  tone,
  children,
}: {
  tone: "green" | "gold" | "red" | "muted";
  children: ReactNode;
}) {
  const map = {
    green: "bg-green-100 text-green-800",
    gold: "bg-gold-100 text-gold-600",
    red: "bg-red-50 text-red-700",
    muted: "bg-ivory text-muted",
  };
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${map[tone]}`}
    >
      {children}
    </span>
  );
}

// Initial-letter avatar for a person or entity.
export function Avatar({ label }: { label: string }) {
  const ch = (label.trim()[0] ?? "?").toUpperCase();
  return (
    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-green-100 text-sm font-semibold text-green-800">
      {ch}
    </span>
  );
}

export function TableShell({
  head,
  children,
}: {
  head: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="overflow-x-auto rounded-2xl border border-line bg-white shadow-sm">
      <table className="w-full text-left text-sm [&_tbody_tr:nth-child(even)]:bg-ivory/20">
        <thead className="border-b border-line bg-ivory/50 text-xs uppercase tracking-wide text-muted">
          <tr>{head}</tr>
        </thead>
        <tbody>{children}</tbody>
      </table>
    </div>
  );
}

export function Th({
  children,
  align = "left",
}: {
  children?: ReactNode;
  align?: "left" | "right";
}) {
  return (
    <th className={`px-4 py-3 font-medium ${align === "right" ? "text-right" : ""}`}>
      {children}
    </th>
  );
}

export function Td({
  children,
  className = "",
  num = false,
}: {
  children?: ReactNode;
  className?: string;
  num?: boolean;
}) {
  return (
    <td className={`px-4 py-3 ${num ? "text-right tabular-nums" : ""} ${className}`}>
      {children}
    </td>
  );
}

export function EmptyRow({ colSpan, children }: { colSpan: number; children: ReactNode }) {
  return (
    <tr className="!bg-transparent">
      <td colSpan={colSpan} className="px-4 py-10 text-center text-sm text-muted">
        {children}
      </td>
    </tr>
  );
}
