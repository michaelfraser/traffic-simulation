/// <reference types="vitest/config" />
import { defineConfig } from "vite";
import { ViteMinifyPlugin } from "vite-plugin-minify";

export default defineConfig(({ command }) => ({
  plugins: [ViteMinifyPlugin({})],
  server: {
    port: 3000,
    open: true,
  },
  base: command === "serve" ? "/" : "/traffic-simulation/",
  build: {
    target: "esnext",
    outDir: "dist",
  },
  test: {
    globals: true,
    environment: "node",
    coverage: {
      provider: "v8",
      reporter: ["text", "json", "html"],
      include: ["src/**"],
      exclude: ["node_modules/", "tests/", "src/main.ts", "src/listeners/**", "src/draw/**", ],
      thresholds: {
        perFile: true,
        lines: 80,
        functions: 80,
        branches: 80,
        statements: 80,
      },
    },
  },
}));
