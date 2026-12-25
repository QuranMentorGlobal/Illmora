import Link from "next/link";
import { Logo } from "@/components/logo";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <main className="relative grid min-h-dvh place-items-center overflow-hidden bg-cream px-4 py-16 text-ink">
      {/* Soft brand backdrop */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10 opacity-70"
        style={{
          background:
            "radial-gradient(60rem 40rem at 50% -10%, var(--color-green-50), transparent 60%)",
        }}
      />
      <div className="w-full max-w-sm">
        <div className="mb-6 flex justify-center">
          <Link href="/" aria-label="Illmora home">
            <Logo />
          </Link>
        </div>
        <div className="rounded-2xl border border-line bg-white p-8 shadow-lg shadow-green-950/5">
          {children}
        </div>
        <p className="mt-6 text-center text-xs text-muted">
          <Link href="/" className="transition hover:text-green-800">
            ← Back to Illmora
          </Link>
        </p>
      </div>
    </main>
  );
}
