import { defineConfig } from "@solidjs/start/config";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  vite: {
    plugins: [tailwindcss()],
    resolve: {
      conditions: ["solid", "browser", "module", "default", "development", "production"],
    },
    ssr: {
      noExternal: ["@solidjs/router", "@solidjs/meta"],
    },
  },
  server: {
    preset: "node-server",
    compatibilityDate: "2026-08-24",
  },
  middleware: "./src/middleware.ts",
});
