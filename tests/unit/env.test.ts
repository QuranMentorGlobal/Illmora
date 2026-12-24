import { afterEach, beforeEach, describe, expect, it } from "vitest";
import {
  REQUIRED_ENV,
  REQUIRED_PUBLIC_ENV,
  REQUIRED_SERVER_ENV,
  missingEnv,
} from "@/lib/env";

const ALL = {
  RESEND_API_KEY: "re_x",
  EMAIL_FROM: "Illmora <hello@illmora.test>",
  EARLY_ACCESS_TO: "hello@illmora.test",
  SUPABASE_SERVICE_ROLE_KEY: "service-key",
  NEXT_PUBLIC_SUPABASE_URL: "https://proj.supabase.co",
  NEXT_PUBLIC_SUPABASE_ANON_KEY: "anon-key",
} as const;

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
});

describe("env declarations", () => {
  it("declares the three Supabase vars", () => {
    expect(REQUIRED_PUBLIC_ENV).toContain("NEXT_PUBLIC_SUPABASE_URL");
    expect(REQUIRED_PUBLIC_ENV).toContain("NEXT_PUBLIC_SUPABASE_ANON_KEY");
    expect(REQUIRED_SERVER_ENV).toContain("SUPABASE_SERVICE_ROLE_KEY");
  });

  it("keeps the three Resend vars", () => {
    expect(REQUIRED_SERVER_ENV).toContain("RESEND_API_KEY");
    expect(REQUIRED_SERVER_ENV).toContain("EMAIL_FROM");
    expect(REQUIRED_SERVER_ENV).toContain("EARLY_ACCESS_TO");
  });

  it("keeps the service-role key on the server-only list, not the public list", () => {
    expect(REQUIRED_PUBLIC_ENV).not.toContain("SUPABASE_SERVICE_ROLE_KEY" as never);
  });
});

describe("missingEnv", () => {
  it("returns [] when everything is set", () => {
    expect(missingEnv()).toEqual([]);
  });

  it("reports each missing var", () => {
    delete process.env.SUPABASE_SERVICE_ROLE_KEY;
    delete process.env.NEXT_PUBLIC_SUPABASE_URL;
    const missing = missingEnv();
    expect(missing).toContain("SUPABASE_SERVICE_ROLE_KEY");
    expect(missing).toContain("NEXT_PUBLIC_SUPABASE_URL");
    expect(missing).not.toContain("RESEND_API_KEY");
  });
});
