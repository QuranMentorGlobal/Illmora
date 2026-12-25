import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { REQUIRED_ENV } from "@/lib/env";
import { GET } from "@/app/api/health/route";

const ALL: Record<string, string> = {
  RESEND_API_KEY: "re_x",
  EMAIL_FROM: "Illmora <hello@illmora.test>",
  EARLY_ACCESS_TO: "hello@illmora.test",
  SUPABASE_SERVICE_ROLE_KEY: "service-key",
  NEXT_PUBLIC_SUPABASE_URL: "https://proj.supabase.co",
  NEXT_PUBLIC_SUPABASE_ANON_KEY: "anon-key",
};

let saved: Record<string, string | undefined>;

beforeEach(() => {
  saved = {};
  for (const key of REQUIRED_ENV) {
    saved[key] = process.env[key];
    process.env[key] = ALL[key];
  }
});

afterEach(() => {
  for (const key of REQUIRED_ENV) {
    if (saved[key] === undefined) delete process.env[key];
    else process.env[key] = saved[key];
  }
  vi.restoreAllMocks();
});

describe("GET /api/health", () => {
  it("returns 503 when a required env var is missing (SPEC §9)", async () => {
    delete process.env.SUPABASE_SERVICE_ROLE_KEY;
    const fetchSpy = vi.spyOn(globalThis, "fetch");
    const res = await GET(new Request("http://localhost/api/health"));
    expect(res.status).toBe(503);
    const body = await res.json();
    expect(body.ok).toBe(false);
    expect(body.error).toBe("missing_env");
    expect(body.missing).toContain("SUPABASE_SERVICE_ROLE_KEY");
    // Must short-circuit before reaching Supabase.
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it("returns 503 when Supabase is unreachable", async () => {
    vi.spyOn(globalThis, "fetch").mockRejectedValue(new Error("ECONNREFUSED"));
    const res = await GET(new Request("http://localhost/api/health"));
    expect(res.status).toBe(503);
    const body = await res.json();
    expect(body.error).toBe("supabase_unreachable");
  });

  it("returns 200 when env is complete and Supabase is reachable", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(
      new Response(JSON.stringify({ date: "now" }), { status: 200 }),
    );
    const res = await GET(new Request("http://localhost/api/health"));
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.ok).toBe(true);
  });
});
