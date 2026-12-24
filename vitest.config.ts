import { defineConfig } from "vitest/config";
import { fileURLToPath } from "node:url";

export default defineConfig({
  resolve: {
    alias: {
      "@": fileURLToPath(new URL("./src", import.meta.url)),
      // The real `server-only` package throws outside a Next react-server bundle.
      "server-only": fileURLToPath(new URL("./tests/stubs/server-only.ts", import.meta.url)),
    },
  },
  test: {
    // Unit tests only. The Playwright e2e suite lives in tests/e2e and is run
    // separately with `npm run test:e2e`.
    include: ["tests/unit/**/*.test.ts"],
    environment: "node",
    globals: true,
  },
});
