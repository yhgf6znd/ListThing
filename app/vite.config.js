import { defineConfig } from "vite";
import vue from "@vitejs/plugin-vue";
import path from "node:path";
import { fileURLToPath } from "node:url";

const rootDir = fileURLToPath(new URL(".", import.meta.url));

export default defineConfig(({ mode }) => ({
  plugins: [vue()],
  server: {
    port: 5173,
  },
  resolve: {
    alias:
      mode === "test"
        ? [
            {
              find: "/wasm/pkg/listthing_wasm.js",
              replacement: path.join(rootDir, "tests/wasm-stub.js"),
            },
          ]
        : [],
  },
  test: {
    environment: "happy-dom",
    setupFiles: "./tests/setup.js",
    globals: true,
  },
}));
