export function LogoMark({ className = "h-8 w-8" }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" className={className} aria-hidden="true">
      <rect width="40" height="40" rx="10" fill="#0b3a2b" />
      <path
        d="M20 6l3.7 6.3L31 10.5l-1.8 7.3L35 21l-5.8 3.2L31 31.5l-7.3-1.8L20 36l-3.7-6.3L9 31.5l1.8-7.3L5 21l5.8-3.2L9 10.5l7.3 1.8z"
        fill="none"
        stroke="#c9a24b"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <path d="M17 15v10h6" fill="none" stroke="#fbf7ee" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function Logo({ light = false }: { light?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2.5">
      <LogoMark />
      <span
        className={`font-display text-2xl font-semibold tracking-tight ${light ? "text-cream" : "text-green-900"}`}
      >
        Illmora
      </span>
    </span>
  );
}
