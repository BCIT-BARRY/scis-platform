import react from "@vitejs/plugin-react";
import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

export default defineConfig({
  plugins: [react()],
  resolve: { alias: { "@": fileURLToPath(new URL(".", import.meta.url)) } },
  test: {
    env: { THROTTLE_IP_MAX: "1000" },
    setupFiles: ["./vitest.googlesetup.ts"],
    unstubEnvs: true,
    projects: [
      {
        extends: true,
        test: {
          name: "unit",
          environment: "node",
          include: ["**/*.unit.test.ts"],
        },
      },
      {
        extends: true,
        test: {
          name: "component",
          environment: "jsdom",
          include: ["**/*.component.test.tsx"],
          setupFiles: ["./vitest.setup.ts"],
        },
      },
      ...(process.env.SUPABASE_LOCAL === "1"
        ? [
            {
              extends: true as const,
              test: {
                name: "supabase",
                environment: "node" as const,
                include: ["tests/supabase/**/*.supabase.test.ts"],
                testTimeout: 30_000,
                hookTimeout: 120_000,
                fileParallelism: false,
              },
            },
          ]
        : []),
    ],
  },
});
