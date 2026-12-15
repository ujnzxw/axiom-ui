/**
 * @file vitest.config.ts
 * @author zhaoxiaowei
 * @date 2026/12/15
 * @responsibility Configure repository-level policy tests.
 */
import { defineConfig } from "vitest/config";

export default defineConfig({ test: { include: ["tests/**/*.test.ts"], environment: "node", reporters: ["default"] } });
