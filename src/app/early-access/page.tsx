import type { Metadata } from "next";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { EarlyAccessForm } from "@/components/early-access-form";

export const metadata: Metadata = {
  title: "Request early access",
  description: "Tell us about your academy and request early access to Illmora.",
};

export default function EarlyAccessPage() {
  return (
    <>
      <Header />
      <main className="bg-cream">
        <div className="mx-auto max-w-2xl px-5 py-16 sm:py-20">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-gold-600">Early access</p>
          <h1 className="mt-3 text-balance text-4xl font-semibold text-green-900 sm:text-5xl">
            Tell us about your academy
          </h1>
          <p className="mt-4 text-lg leading-relaxed text-muted">
            We are onboarding a small number of academies first. Share a few details and we will get in touch.
          </p>
          <div className="mt-10">
            <EarlyAccessForm />
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
