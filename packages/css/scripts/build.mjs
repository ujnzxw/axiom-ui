/**
 * @file build.mjs
 * @author zhaoxiaowei
 * @date 2026/12/15
 * @responsibility Copy the framework-neutral CSS layers into the distributable package.
 */
import { rmSync, cpSync, existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const dist = join(root, "dist");
if (process.argv.includes("--check") && existsSync(join(dist, "index.css"))) process.exit(0);
mkdirSync(dist, { recursive: true });
for (const file of ["reset.css", "components.css", "grid.css", "ai.css", "utilities.css"]) {
  cpSync(join(root, "src", file), join(dist, file));
}
rmSync(join(dist, "themes"), { force: true, recursive: true });
cpSync(join(root, "..", "tokens", "dist", "themes"), join(dist, "themes"), { recursive: true });
const tokens = readFileSync(join(root, "..", "tokens", "dist", "tokens.css"), "utf8");
const layers = ["reset.css", "components.css", "grid.css", "ai.css", "utilities.css"].map((file) => readFileSync(join(root, "src", file), "utf8")).join("\n");
writeFileSync(join(dist, "index.css"), `${tokens}\n${layers}`);
