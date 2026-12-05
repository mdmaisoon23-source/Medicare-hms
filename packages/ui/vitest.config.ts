import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: {
    alias: {
      "@medi-care/types": fileURLToPath(
        new URL("../types/src/index.ts", import.meta.url)
      ),
      "@medi-care/api-client": fileURLToPath(
        new URL("../api-client/src/index.ts", import.meta.url)
      ),
    },
  },
  test: {
    environment: "jsdom",
    include: ["src/**/*.test.{ts,tsx}"],
  },
});
