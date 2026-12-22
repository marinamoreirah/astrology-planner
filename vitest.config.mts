import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

export default defineConfig(({ mode }) => ({
  resolve: {
    alias: {
      "@": fileURLToPath(new URL("./src", import.meta.url)),
      // "server-only" throws outside the Next server; tests run server code directly
      "server-only": fileURLToPath(new URL("./src/test/empty-module.ts", import.meta.url)),
    },
  },
  // `--mode try` runs only the manual checks against real providers (*.try.ts), which spend money;
  // `--mode eval` runs the reading eval (*.eval.ts), which reads the local database and may spend money too
  test: { include: mode === "try" ? ["src/**/*.try.ts"] : mode === "eval" ? ["src/**/*.eval.ts"] : ["src/**/*.test.ts"] },
}));
