import { NextResponse } from "next/server";
import { getEnv, missingEnv } from "@/lib/env";

export const dynamic = "force-dynamic";

type Payload = {
  name?: unknown;
  email?: unknown;
  academy?: unknown;
  country?: unknown;
  students?: unknown;
  message?: unknown;
  website?: unknown; // honeypot
};

const STUDENT_BANDS = ["1-50", "51-200", "201-750", "750+"];

const clean = (value: unknown, max: number) =>
  typeof value === "string" ? value.trim().slice(0, max) : "";

const escapeHtml = (value: string) =>
  value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export async function POST(request: Request) {
  let body: Payload;
  try {
    body = (await request.json()) as Payload;
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid request." }, { status: 400 });
  }

  // Honeypot: bots fill the hidden field. Pretend success, send nothing.
  if (clean(body.website, 200)) return NextResponse.json({ ok: true });

  const name = clean(body.name, 120);
  const email = clean(body.email, 200).toLowerCase();
  const academy = clean(body.academy, 160);
  const country = clean(body.country, 80);
  const students = clean(body.students, 20);
  const message = clean(body.message, 1500);

  if (name.length < 2 || academy.length < 2 || !EMAIL_RE.test(email)) {
    return NextResponse.json(
      { ok: false, error: "Please enter your name, academy name and a valid email." },
      { status: 400 },
    );
  }
  if (students && !STUDENT_BANDS.includes(students)) {
    return NextResponse.json({ ok: false, error: "Invalid student range." }, { status: 400 });
  }

  // Never drop a lead silently: if email is not configured, say so.
  const missing = missingEnv();
  if (missing.length > 0) {
    console.error("[early-access] missing env vars:", missing.join(", "));
    return NextResponse.json(
      { ok: false, error: "Sign-ups are temporarily unavailable. Please email us directly." },
      { status: 503 },
    );
  }

  const rows: [string, string][] = [
    ["Name", name],
    ["Email", email],
    ["Academy", academy],
    ["Country", country || "-"],
    ["Students", students || "-"],
    ["Message", message || "-"],
  ];

  const html =
    `<h2>New Illmora early-access request</h2><table cellpadding="6">` +
    rows
      .map(([k, v]) => `<tr><td><strong>${k}</strong></td><td>${escapeHtml(v).replace(/\n/g, "<br>")}</td></tr>`)
      .join("") +
    `</table>`;

  const text = rows.map(([k, v]) => `${k}: ${v}`).join("\n");

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${getEnv("RESEND_API_KEY")}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: getEnv("EMAIL_FROM"),
        to: [getEnv("EARLY_ACCESS_TO")],
        reply_to: email,
        subject: `Illmora early access: ${academy}`,
        html,
        text,
      }),
    });

    if (!res.ok) {
      console.error("[early-access] Resend error", res.status, await res.text());
      return NextResponse.json(
        { ok: false, error: "We could not send your request. Please try again shortly." },
        { status: 502 },
      );
    }
  } catch (error) {
    console.error("[early-access] network error", error);
    return NextResponse.json(
      { ok: false, error: "We could not send your request. Please try again shortly." },
      { status: 502 },
    );
  }

  return NextResponse.json({ ok: true });
}
