import Link from "next/link";
import { Menu } from "lucide-react";
import { Logo } from "./logo";
import { NAV } from "@/content/site";

export function Header() {
  return (
    <header className="sticky top-0 z-50 border-b border-line/70 bg-cream/90 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5">
        <Link href="/" aria-label="Illmora home">
          <Logo />
        </Link>

        <nav aria-label="Primary" className="hidden items-center gap-8 md:flex">
          {NAV.map((item) => (
            <a key={item.href} href={`/${item.href}`} className="text-sm font-medium text-muted transition hover:text-green-900">
              {item.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          <Link
            href="/early-access"
            className="hidden rounded-full bg-green-900 px-5 py-2.5 text-sm font-semibold text-cream transition hover:bg-green-800 sm:inline-block"
          >
            Request access
          </Link>

          <details className="group relative md:hidden">
            <summary
              className="flex h-10 w-10 cursor-pointer list-none items-center justify-center rounded-lg border border-line text-green-900 [&::-webkit-details-marker]:hidden"
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" />
            </summary>
            <div className="absolute right-0 mt-2 w-56 rounded-xl border border-line bg-cream p-2 shadow-lg">
              {NAV.map((item) => (
                <a key={item.href} href={`/${item.href}`} className="block rounded-lg px-3 py-2.5 text-sm font-medium text-ink hover:bg-ivory">
                  {item.label}
                </a>
              ))}
              <Link href="/early-access" className="mt-1 block rounded-lg bg-green-900 px-3 py-2.5 text-center text-sm font-semibold text-cream">
                Request access
              </Link>
            </div>
          </details>
        </div>
      </div>
    </header>
  );
}
