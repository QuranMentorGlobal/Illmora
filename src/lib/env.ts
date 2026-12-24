// Single source of truth for environment variables.
// Every variable the app depends on is declared here and asserted by GET /api/health.

export const REQUIRED_ENV = [
  "RESEND_API_KEY", // Resend API key, used to email early-access requests
  "EMAIL_FROM", // Verified sender, e.g. "Illmora <hello@illmora.com>"
  "EARLY_ACCESS_TO", // Inbox that receives early-access requests
] as const;

export type RequiredEnvKey = (typeof REQUIRED_ENV)[number];

export function missingEnv(): RequiredEnvKey[] {
  return REQUIRED_ENV.filter((key) => !process.env[key]?.trim());
}

export function getEnv(key: RequiredEnvKey): string {
  const value = process.env[key]?.trim();
  if (!value) throw new Error(`Missing required environment variable: ${key}`);
  return value;
}

// Optional. Used for sitemap, robots and canonical URLs.
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? "https://illmora.com").replace(/\/$/, "");
