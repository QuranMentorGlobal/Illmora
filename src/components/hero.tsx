import Link from "next/link";
import { ArrowRight, Clock, Video } from "lucide-react";
import { BRAND } from "@/content/site";

const SAMPLE_CLASSES = [
  { time: "16:00", title: "Noorani Qaida", kind: "Group", who: "6 students", status: "Up next", live: true },
  { time: "17:30", title: "Tajweed, Level 2", kind: "One-to-one", who: "1 student", status: "Scheduled", live: false },
  { time: "19:00", title: "Hifz revision", kind: "One-to-one", who: "1 student", status: "Scheduled", live: false },
];

function DashboardMock() {
  return (
    <div className="relative" aria-hidden="true">
      <div className="absolute -inset-4 rounded-[2rem] bg-gold-500/10 blur-2xl" />
      <div className="relative overflow-hidden rounded-2xl border border-gold-500/30 bg-cream text-ink shadow-2xl shadow-black/30">
        <div className="flex items-center justify-between border-b border-line bg-ivory px-5 py-3">
          <div className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-green-900/25" />
            <span className="h-2.5 w-2.5 rounded-full bg-green-900/25" />
            <span className="h-2.5 w-2.5 rounded-full bg-green-900/25" />
          </div>
          <span className="text-xs font-medium text-muted">Teacher · Today</span>
          <span className="rounded-full bg-gold-100 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-gold-600">
            Sample
          </span>
        </div>

        <div className="space-y-3 p-5">
          <div className="flex items-baseline justify-between">
            <p className="font-display text-lg font-semibold text-green-900">Today&apos;s classes</p>
            <p className="flex items-center gap-1 text-xs text-muted">
              <Clock className="h-3.5 w-3.5" /> Shown in your local time
            </p>
          </div>

          {SAMPLE_CLASSES.map((c) => (
            <div
              key={c.title}
              className={`flex items-center gap-4 rounded-xl border p-3.5 ${
                c.live ? "border-green-800/30 bg-green-50" : "border-line bg-white/60"
              }`}
            >
              <div className="w-12 text-center">
                <p className="font-display text-lg font-semibold text-green-900">{c.time}</p>
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold">{c.title}</p>
                <p className="text-xs text-muted">
                  {c.kind} · {c.who}
                </p>
              </div>
              {c.live ? (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-green-900 px-3 py-1.5 text-xs font-semibold text-cream">
                  <Video className="h-3.5 w-3.5" /> Join
                </span>
              ) : (
                <span className="rounded-full bg-ivory px-3 py-1.5 text-xs font-medium text-muted">{c.status}</span>
              )}
            </div>
          ))}

          <div className="grid grid-cols-3 gap-3 pt-1">
            {[
              ["Attendance", "94%"],
              ["Reports done", "12/12"],
              ["Active students", "48"],
            ].map(([label, value]) => (
              <div key={label} className="rounded-xl border border-line bg-white/60 p-3 text-center">
                <p className="font-display text-xl font-semibold text-green-900">{value}</p>
                <p className="text-[11px] text-muted">{label}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export function Hero() {
  return (
    <section className="pattern-star relative overflow-hidden bg-green-900 text-cream">
      <div className="absolute inset-0 bg-gradient-to-b from-green-950/40 via-transparent to-green-950/60" />
      <div className="relative mx-auto grid max-w-6xl items-center gap-14 px-5 py-20 md:py-28 lg:grid-cols-[1.05fr_0.95fr]">
        <div className="fade-up">
          <p className="mb-5 inline-flex items-center gap-2 rounded-full border border-gold-500/40 bg-gold-500/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-gold-400">
            Early access · Academy management platform
          </p>
          <h1 className="text-balance text-4xl font-semibold leading-[1.08] sm:text-5xl lg:text-6xl">
            Run Your Academy. <span className="text-gold-400">Not Your Administration.</span>
          </h1>
          <p className="mt-6 max-w-xl text-lg leading-relaxed text-cream/80">{BRAND.subline}</p>

          <div className="mt-9 flex flex-col gap-3 sm:flex-row">
            <Link
              href="/early-access"
              className="inline-flex items-center justify-center gap-2 rounded-full bg-gold-500 px-7 py-3.5 text-base font-semibold text-green-950 transition hover:bg-gold-400"
            >
              Request early access <ArrowRight className="h-4 w-4" />
            </Link>
            <a
              href="#features"
              className="inline-flex items-center justify-center rounded-full border border-cream/30 px-7 py-3.5 text-base font-semibold text-cream transition hover:bg-cream/10"
            >
              See what it does
            </a>
          </div>

          <p className="mt-6 text-sm text-cream/60">
            For online Quran, Tajweed, Hifz and Islamic studies academies.
          </p>
        </div>

        <div className="fade-up [animation-delay:150ms]">
          <DashboardMock />
        </div>
      </div>
    </section>
  );
}
