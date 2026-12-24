import Link from "next/link";
import {
  Bell,
  BookOpenCheck,
  CalendarClock,
  Check,
  ClipboardCheck,
  ShieldCheck,
  Users,
  X,
} from "lucide-react";
import type { ComponentType } from "react";
import { COMING_NEXT, FAQS, FEATURES, PAIN_POINTS, PLANS, PORTALS, STEPS, WHY } from "@/content/site";

const ICONS: Record<string, ComponentType<{ className?: string }>> = {
  calendar: CalendarClock,
  check: ClipboardCheck,
  book: BookOpenCheck,
  users: Users,
  bell: Bell,
  shield: ShieldCheck,
};

function SectionHead({ eyebrow, title, body }: { eyebrow: string; title: string; body?: string }) {
  return (
    <div className="mx-auto max-w-2xl text-center">
      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-gold-600">{eyebrow}</p>
      <h2 className="mt-3 text-balance text-3xl font-semibold text-green-900 sm:text-4xl">{title}</h2>
      {body ? <p className="mt-4 text-lg leading-relaxed text-muted">{body}</p> : null}
    </div>
  );
}

export function Problem() {
  return (
    <section className="border-b border-line bg-ivory">
      <div className="mx-auto max-w-6xl px-5 py-20">
        <SectionHead
          eyebrow="The problem"
          title="Most academies run on five tools that don't talk to each other"
          body="WhatsApp, spreadsheets, a calendar, a video app and a pile of documents. It works, until it doesn't."
        />
        <ul className="mx-auto mt-12 grid max-w-4xl gap-3 sm:grid-cols-2">
          {PAIN_POINTS.map((p) => (
            <li key={p} className="flex items-start gap-3 rounded-xl border border-line bg-cream px-4 py-3.5">
              <X className="mt-0.5 h-4 w-4 shrink-0 text-gold-600" />
              <span className="text-[15px] text-ink">{p}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export function Features() {
  return (
    <section id="features" className="bg-cream">
      <div className="mx-auto max-w-6xl px-5 py-24">
        <SectionHead
          eyebrow="Features"
          title="Everything your academy does every day, in one place"
          body="Focused on the academic and operational work. No fee collection, no accounting, no clutter."
        />
        <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((f) => {
            const Icon = ICONS[f.icon];
            return (
              <article
                key={f.title}
                className="group rounded-2xl border border-line bg-white/70 p-7 transition hover:-translate-y-0.5 hover:border-gold-500/60 hover:shadow-lg hover:shadow-green-900/5"
              >
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-green-900 text-gold-400">
                  <Icon className="h-5 w-5" />
                </span>
                <h3 className="mt-5 text-xl font-semibold text-green-900">{f.title}</h3>
                <p className="mt-2.5 text-[15px] leading-relaxed text-muted">{f.body}</p>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export function Portals() {
  return (
    <section id="portals" className="pattern-star bg-green-900 text-cream">
      <div className="mx-auto max-w-6xl px-5 py-24">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-gold-400">Four portals</p>
          <h2 className="mt-3 text-balance text-3xl font-semibold sm:text-4xl">The right view for every person</h2>
          <p className="mt-4 text-lg leading-relaxed text-cream/75">
            Admins, teachers and students each get a focused workspace. What they can see is enforced by the system, not just the screen.
          </p>
        </div>
        <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {PORTALS.map((p) => (
            <article key={p.role} className="rounded-2xl border border-gold-500/25 bg-green-950/50 p-6 backdrop-blur-sm">
              <h3 className="text-xl font-semibold text-gold-400">{p.role}</h3>
              <p className="mt-2 text-sm leading-relaxed text-cream/75">{p.line}</p>
              <ul className="mt-5 space-y-2.5">
                {p.items.map((i) => (
                  <li key={i} className="flex items-start gap-2.5 text-sm text-cream/90">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-gold-500" />
                    {i}
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

export function HowItWorks() {
  return (
    <section id="how" className="bg-cream">
      <div className="mx-auto max-w-6xl px-5 py-24">
        <SectionHead eyebrow="How it works" title="From first login to first lesson report in a day" />
        <ol className="mt-14 grid gap-6 md:grid-cols-4">
          {STEPS.map((s, i) => (
            <li key={s.title} className="relative rounded-2xl border border-line bg-white/70 p-6">
              <span className="font-display text-4xl font-semibold text-gold-500">{String(i + 1).padStart(2, "0")}</span>
              <h3 className="mt-3 text-lg font-semibold text-green-900">{s.title}</h3>
              <p className="mt-2 text-[15px] leading-relaxed text-muted">{s.body}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

export function WhyIllmora() {
  return (
    <section className="border-y border-line bg-ivory">
      <div className="mx-auto max-w-6xl px-5 py-24">
        <SectionHead eyebrow="Why Illmora" title="Built around how Quran academies actually work" />
        <div className="mt-14 grid gap-x-10 gap-y-8 md:grid-cols-2">
          {WHY.map((w) => (
            <div key={w.title} className="flex gap-4">
              <span className="mt-1 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-green-900 text-gold-400">
                <Check className="h-4 w-4" />
              </span>
              <div>
                <h3 className="text-xl font-semibold text-green-900">{w.title}</h3>
                <p className="mt-1.5 text-[15px] leading-relaxed text-muted">{w.body}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function Pricing() {
  return (
    <section id="pricing" className="bg-cream">
      <div className="mx-auto max-w-6xl px-5 py-24">
        <SectionHead
          eyebrow="Pricing preview"
          title="Simple monthly plans for founding academies"
          body="Founding prices are locked in for early academies and confirmed when you join. Annual billing will be discounted."
        />
        <div className="mt-14 grid gap-6 lg:grid-cols-3">
          {PLANS.map((plan) => (
            <article
              key={plan.name}
              className={`relative flex flex-col rounded-2xl border p-8 ${
                plan.highlight
                  ? "border-green-900 bg-green-900 text-cream shadow-xl shadow-green-900/20"
                  : "border-line bg-white/70"
              }`}
            >
              {plan.highlight ? (
                <span className="absolute -top-3 left-8 rounded-full bg-gold-500 px-3 py-1 text-xs font-semibold text-green-950">
                  Most popular
                </span>
              ) : null}
              <h3 className={`text-2xl font-semibold ${plan.highlight ? "text-gold-400" : "text-green-900"}`}>{plan.name}</h3>
              <p className={`mt-1 text-sm ${plan.highlight ? "text-cream/70" : "text-muted"}`}>{plan.blurb}</p>
              <p className="mt-6 flex items-baseline gap-1">
                <span className="font-display text-5xl font-semibold">{plan.price}</span>
                <span className={`text-sm ${plan.highlight ? "text-cream/70" : "text-muted"}`}>/ month</span>
              </p>
              <p className={`mt-2 text-sm font-medium ${plan.highlight ? "text-cream" : "text-ink"}`}>
                {plan.students} · {plan.teachers}
              </p>
              <ul className="mt-6 flex-1 space-y-3">
                {plan.points.map((pt) => (
                  <li key={pt} className="flex items-start gap-2.5 text-sm">
                    <Check className={`mt-0.5 h-4 w-4 shrink-0 ${plan.highlight ? "text-gold-400" : "text-green-700"}`} />
                    <span className={plan.highlight ? "text-cream/90" : "text-ink"}>{pt}</span>
                  </li>
                ))}
              </ul>
              <Link
                href="/early-access"
                className={`mt-8 inline-flex items-center justify-center rounded-full px-6 py-3 text-sm font-semibold transition ${
                  plan.highlight
                    ? "bg-gold-500 text-green-950 hover:bg-gold-400"
                    : "bg-green-900 text-cream hover:bg-green-800"
                }`}
              >
                Request access
              </Link>
            </article>
          ))}
        </div>

        <div className="mx-auto mt-12 max-w-3xl rounded-2xl border border-dashed border-gold-500/60 bg-gold-100/40 p-6 text-center">
          <p className="text-sm font-semibold uppercase tracking-wider text-gold-600">Coming next</p>
          <p className="mt-2 text-[15px] text-ink">{COMING_NEXT.join(" · ")}</p>
          <p className="mt-2 text-sm text-muted">
            Larger than 750 students, or need something custom? Ask us about an Enterprise plan.
          </p>
        </div>
      </div>
    </section>
  );
}

export function Faq() {
  return (
    <section id="faq" className="border-t border-line bg-ivory">
      <div className="mx-auto max-w-3xl px-5 py-24">
        <SectionHead eyebrow="FAQ" title="Questions academies ask us" />
        <div className="mt-12 divide-y divide-line rounded-2xl border border-line bg-cream">
          {FAQS.map((f) => (
            <details key={f.q} className="group px-6 py-5">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-left text-lg font-semibold text-green-900 [&::-webkit-details-marker]:hidden">
                {f.q}
                <span className="text-2xl leading-none text-gold-600 transition group-open:rotate-45">+</span>
              </summary>
              <p className="mt-3 text-[15px] leading-relaxed text-muted">{f.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

export function FinalCta() {
  return (
    <section className="pattern-star bg-green-900 text-cream">
      <div className="mx-auto max-w-4xl px-5 py-24 text-center">
        <h2 className="text-balance text-3xl font-semibold sm:text-5xl">Ready to run your academy with less administration?</h2>
        <p className="mx-auto mt-5 max-w-xl text-lg text-cream/75">
          We are onboarding a small number of academies first. Tell us about yours and we will be in touch.
        </p>
        <Link
          href="/early-access"
          className="mt-9 inline-flex items-center justify-center rounded-full bg-gold-500 px-8 py-4 text-base font-semibold text-green-950 transition hover:bg-gold-400"
        >
          Request early access
        </Link>
      </div>
    </section>
  );
}
