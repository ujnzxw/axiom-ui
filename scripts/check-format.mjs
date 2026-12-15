/**
 * @file check-format.mjs
 * @author zhaoxiaowei
 * @date 2026/12/15
 * @responsibility Verify deterministic text hygiene across Axiom source and documentation files.
 */
import { readdirSync, readFileSync, statSync } from "node:fs";
import { dirname, extname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const roots = ["packages", "apps/docs/src", "tests", "scripts", "skills", "docs"];
const extensions = new Set([".ts", ".tsx", ".css", ".mjs", ".json", ".md", ".html"]);
const skipped = new Set(["node_modules", "dist", "releases", "coverage", ".git", "visual-review"]);
const failures = [];
const visit = (path) => {
  for (const name of readdirSync(path)) {
    if (skipped.has(name)) continue;
    const file = join(path, name);
    if (statSync(file).isDirectory()) { visit(file); continue; }
    if (!extensions.has(extname(file))) continue;
    const text = readFileSync(file, "utf8");
    const rel = relative(root, file);
    if (!text.endsWith("\n")) failures.push(`${rel}: missing final newline`);
    if (/[ \t]+$/m.test(text)) failures.push(`${rel}: trailing whitespace`);
    if (/\r\n/.test(text)) failures.push(`${rel}: CRLF line ending`);
  }
};
for (const entry of roots) visit(join(root, entry));
if (failures.length) { console.error(failures.join("\n")); process.exit(1); }
console.log("Format hygiene passed (UTF-8, LF, no trailing whitespace, final newline).");
