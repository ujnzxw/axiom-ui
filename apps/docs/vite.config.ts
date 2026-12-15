/**
 * @file vite.config.ts
 * @author zhaoxiaowei
 * @date 2026/12/15
 * @responsibility Build and serve the local Axiom UI documentation studio.
 */
import { defineConfig } from "vite";

export default defineConfig({
  base: "./",
  server: { host: "127.0.0.1", port: 4180, strictPort: true },
  preview: { host: "127.0.0.1", port: 4180, strictPort: true },
  build: { outDir: "dist", sourcemap: true },
});
