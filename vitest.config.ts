import { defineConfig, mergeConfig } from "vitest/config";
import viteConfig from "./vite.config";

export default mergeConfig(
  viteConfig,
  defineConfig({
    test: {
      environment: "jsdom",
      include: ["src/**/*.test.{ts,tsx}"],
      setupFiles: ["src/test/setup.ts"],
      testTimeout: 20_000,
      // A made-up address: tests answer these requests themselves and never reach a real API.
      env: { VITE_API_BASE_URL: "http://api.test/api" },
    },
  }),
);
