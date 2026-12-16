/**
 * @file copy-style.mjs
 * @author zhaoxiaowei
 * @date 2026/12/16
 * @responsibility Copy an optional module's framework-neutral stylesheet into its distributable package.
 */
import { cpSync, existsSync, mkdirSync } from "node:fs";
if (!existsSync("src/styles.css")) process.exit(0);
mkdirSync("dist", { recursive: true });
cpSync("src/styles.css", "dist/styles.css");
