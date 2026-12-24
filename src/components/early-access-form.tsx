"use client";

import { useState } from "react";
import { CheckCircle2, Loader2 } from "lucide-react";

type Status = "idle" | "sending" | "done" | "error";

const field =
  "mt-1.5 w-full rounded-xl border border-line bg-white px-4 py-3 text-[15px] text-ink outline-none transition placeholder:text-muted/60 focus:border-green-800 focus:ring-2 focus:ring-gold-500/40";

export function EarlyAccessForm() {
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState("");

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = Object.fromEntries(new FormData(form).entries());

    setStatus("sending");
    setError("");

    try {
      const res = await fetch("/api/early-access", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const json = (await res.json().catch(() => ({}))) as { ok?: boolean; error?: string };

      if (!res.ok || !json.ok) {
        setError(json.error ?? "Something went wrong. Please try again.");
        setStatus("error");
        return;
      }
      form.reset();
      setStatus("done");
    } catch {
      setError("Network error. Please check your connection and try again.");
      setStatus("error");
    }
  }

  if (status === "done") {
    return (
      <div role="status" className="rounded-2xl border border-green-800/20 bg-green-50 p-10 text-center">
        <CheckCircle2 className="mx-auto h-12 w-12 text-green-800" />
        <h2 className="mt-4 text-2xl font-semibold text-green-900">Request received</h2>
        <p className="mt-2 text-muted">Thank you. We will contact you at the email you gave us.</p>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="space-y-5 rounded-2xl border border-line bg-white/70 p-6 sm:p-8" noValidate>
      <div className="grid gap-5 sm:grid-cols-2">
        <label className="block text-sm font-semibold text-green-900">
          Your name
          <input name="name" required maxLength={120} autoComplete="name" className={field} placeholder="Full name" />
        </label>
        <label className="block text-sm font-semibold text-green-900">
          Email
          <input name="email" type="email" required maxLength={200} autoComplete="email" className={field} placeholder="you@academy.com" />
        </label>
      </div>

      <label className="block text-sm font-semibold text-green-900">
        Academy name
        <input name="academy" required maxLength={160} className={field} placeholder="e.g. Al-Noor Quran Academy" />
      </label>

      <div className="grid gap-5 sm:grid-cols-2">
        <label className="block text-sm font-semibold text-green-900">
          Country
          <input name="country" maxLength={80} autoComplete="country-name" className={field} placeholder="Where you operate from" />
        </label>
        <label className="block text-sm font-semibold text-green-900">
          Number of students
          <select name="students" defaultValue="" className={field}>
            <option value="">Select a range</option>
            <option value="1-50">1 to 50</option>
            <option value="51-200">51 to 200</option>
            <option value="201-750">201 to 750</option>
            <option value="750+">750+</option>
          </select>
        </label>
      </div>

      <label className="block text-sm font-semibold text-green-900">
        How do you run things today? <span className="font-normal text-muted">(optional)</span>
        <textarea name="message" rows={4} maxLength={1500} className={field} placeholder="WhatsApp, spreadsheets, another tool..." />
      </label>

      {/* Honeypot: hidden from people, filled by bots */}
      <div className="absolute -left-[9999px] h-0 w-0 overflow-hidden" aria-hidden="true">
        <label>
          Website
          <input name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      {status === "error" ? (
        <p role="alert" className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-800">
          {error}
        </p>
      ) : null}

      <button
        type="submit"
        disabled={status === "sending"}
        className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-green-900 px-7 py-3.5 text-base font-semibold text-cream transition hover:bg-green-800 disabled:cursor-not-allowed disabled:opacity-70"
      >
        {status === "sending" ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" /> Sending...
          </>
        ) : (
          "Request early access"
        )}
      </button>
      <p className="text-center text-xs text-muted">No payment needed. We only use your details to contact you about Illmora.</p>
    </form>
  );
}
