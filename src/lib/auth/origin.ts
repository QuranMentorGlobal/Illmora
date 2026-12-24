import { headers } from "next/headers";
import { SITE_URL } from "@/lib/env";

// Resolves the request origin for building auth email redirect links, falling
// back to the configured SITE_URL. Server-only (reads request headers).
export async function getRequestOrigin(): Promise<string> {
  const h = await headers();
  const origin = h.get("origin");
  if (origin) return origin.replace(/\/$/, "");

  const host = h.get("x-forwarded-host") ?? h.get("host");
  if (host) {
    const proto = h.get("x-forwarded-proto") ?? "https";
    return `${proto}://${host}`.replace(/\/$/, "");
  }
  return SITE_URL;
}
