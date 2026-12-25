// ESLint flat config.
//
// Security rule (SPEC §0.4 / §5.6): the Supabase service-role module and the
// SUPABASE_SERVICE_ROLE_KEY env var must never reach a client bundle. We enforce
// this three ways:
//   1. `import "server-only"` inside src/lib/supabase/service.ts (runtime guard).
//   2. The ESLint rules below (static guard).
//   3. scripts/check-client-bundle.mjs grepping the built output (CI guard).
import js from "@eslint/js";
import tseslint from "typescript-eslint";
import nextPlugin from "@next/eslint-plugin-next";
import reactHooks from "eslint-plugin-react-hooks";
import globals from "globals";

const SERVICE_MODULE_SPECIFIERS = [
  "@/lib/supabase/service",
  "./service",
  "../supabase/service",
  "../../supabase/service",
  "server-only",
];

export default tseslint.config(
  {
    ignores: [
      "node_modules/**",
      ".next/**",
      "out/**",
      "build/**",
      "coverage/**",
      "playwright-report/**",
      "test-results/**",
      "next-env.d.ts",
    ],
  },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  {
    plugins: { "@next/next": nextPlugin, "react-hooks": reactHooks },
    languageOptions: {
      globals: { ...globals.browser, ...globals.node },
    },
    rules: {
      ...nextPlugin.configs.recommended.rules,
      ...nextPlugin.configs["core-web-vitals"].rules,
      ...reactHooks.configs.recommended.rules,
      "@typescript-eslint/no-unused-vars": [
        "error",
        { argsIgnorePattern: "^_", varsIgnorePattern: "^_" },
      ],
      // Reading the service-role key is forbidden by default. The two server-only
      // files that legitimately read it are exempted in the override below.
      "no-restricted-properties": [
        "error",
        {
          object: "process",
          property: "env",
          // This generic message fires nowhere on its own; the targeted syntax
          // rule below is what blocks the specific key.
        },
      ],
      "no-restricted-syntax": [
        "error",
        {
          selector:
            "MemberExpression[object.object.name='process'][object.property.name='env'][property.name='SUPABASE_SERVICE_ROLE_KEY']",
          message:
            "SUPABASE_SERVICE_ROLE_KEY may only be read in src/lib/supabase/service.ts.",
        },
        {
          selector:
            "MemberExpression[object.object.name='process'][object.property.name='env'][property.value='SUPABASE_SERVICE_ROLE_KEY']",
          message:
            "SUPABASE_SERVICE_ROLE_KEY may only be read in src/lib/supabase/service.ts.",
        },
        {
          selector:
            "MemberExpression[object.object.name='process'][object.property.name='env'][property.name='SUPABASE_SECRET_KEY']",
          message:
            "SUPABASE_SECRET_KEY may only be read in src/lib/supabase/service.ts.",
        },
        {
          selector:
            "MemberExpression[object.object.name='process'][object.property.name='env'][property.value='SUPABASE_SECRET_KEY']",
          message:
            "SUPABASE_SECRET_KEY may only be read in src/lib/supabase/service.ts.",
        },
      ],
    },
  },
  // Turn the blunt no-restricted-properties rule off everywhere; we rely on the
  // targeted no-restricted-syntax selectors above for the real check.
  {
    rules: { "no-restricted-properties": "off" },
  },
  // Client-side code (components and any "use client" module) must not import the
  // server-only service client or the `server-only` guard package.
  {
    files: ["src/components/**/*.{ts,tsx}", "src/**/*.client.{ts,tsx}"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          paths: SERVICE_MODULE_SPECIFIERS.map((name) => ({
            name,
            message:
              "Server-only module. Never import the service-role client into client code (SPEC §5.6).",
          })),
        },
      ],
    },
  },
  // The service module and env module are the only places allowed to name the
  // service-role key.
  {
    files: ["src/lib/supabase/service.ts", "src/lib/env.ts"],
    rules: { "no-restricted-syntax": "off" },
  },
  // Test and script files run only on the server / in CI.
  {
    files: ["tests/**/*.{ts,tsx}", "scripts/**/*.mjs", "*.config.{ts,mjs}"],
    languageOptions: { globals: { ...globals.node } },
    rules: { "no-restricted-syntax": "off" },
  },
);
