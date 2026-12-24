import Link from "next/link";
import { Logo } from "./logo";
import { FOOTER_LINKS } from "@/content/site";

export function Footer() {
  return (
    <footer className="bg-green-950 text-cream/70">
      <div className="mx-auto flex max-w-6xl flex-col gap-8 px-5 py-12 md:flex-row md:items-center md:justify-between">
        <div>
          <Logo light />
          <p className="mt-3 max-w-xs text-sm">Academy management for Quran and Islamic education academies.</p>
        </div>
        <nav aria-label="Footer" className="flex flex-wrap gap-x-7 gap-y-3 text-sm">
          {FOOTER_LINKS.map((l) =>
            l.href.startsWith("#") ? (
              <a key={l.href} href={`/${l.href}`} className="transition hover:text-gold-400">
                {l.label}
              </a>
            ) : (
              <Link key={l.href} href={l.href} className="transition hover:text-gold-400">
                {l.label}
              </Link>
            ),
          )}
        </nav>
      </div>
      <div className="border-t border-cream/10 py-5 text-center text-xs text-cream/50">
        © {new Date().getFullYear()} Illmora. All rights reserved.
      </div>
    </footer>
  );
}
