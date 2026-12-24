import { defineConfig } from "@playwright/test";

// The cross-tenant acceptance suite (SPEC §9). It talks to a SEPARATE test
// Supabase project — never production. global-setup refuses to run if
// TEST_SUPABASE_URL is unset or equals the production NEXT_PUBLIC_SUPABASE_URL.
//
// Required CI secrets:
//   TEST_SUPABASE_URL
//   TEST_SUPABASE_ANON_KEY
//   TEST_SUPABASE_SERVICE_ROLE_KEY
const TEST_URL = process.env.TEST_SUPABASE_URL ?? "";
const PORT = Number(process.env.PORT ?? 3000);
const BASE_URL = process.env.E2E_BASE_URL ?? `http://127.0.0.1:${PORT}`;

export default defineConfig({
  testDir: "./tests/e2e",
  fullyParallel: false,
  forbidOnly: !!process.env.CI,
  retries: 0,
  workers: 1,
  reporter: process.env.CI ? [["github"], ["list"]] : "list",
  globalSetup: "./tests/e2e/global-setup.ts",
  globalTeardown: "./tests/e2e/global-teardown.ts",
  use: {
    baseURL: BASE_URL,
    trace: "on-first-retry",
  },
  // Start the app so page-level guard tests (non-admin hitting admin routes)
  // can run. The app is pointed at the TEST Supabase project.
  webServer: {
    command: "npm run start",
    url: BASE_URL,
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
    env: {
      NEXT_PUBLIC_SUPABASE_URL: TEST_URL,
      NEXT_PUBLIC_SUPABASE_ANON_KEY: process.env.TEST_SUPABASE_ANON_KEY ?? "",
      SUPABASE_SERVICE_ROLE_KEY: process.env.TEST_SUPABASE_SERVICE_ROLE_KEY ?? "",
      // Non-secret placeholders so /api/health env assertion passes in e2e.
      RESEND_API_KEY: process.env.RESEND_API_KEY ?? "test",
      EMAIL_FROM: process.env.EMAIL_FROM ?? "Illmora <test@illmora.test>",
      EARLY_ACCESS_TO: process.env.EARLY_ACCESS_TO ?? "test@illmora.test",
    },
  },
});
