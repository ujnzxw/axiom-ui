/**
 * @file check-licenses.mjs
 * @author zhaoxiaowei
 * @date 2026/12/15
 * @responsibility Verify package license declarations and reference attribution before a local release.
 */
import { readFileSync, readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const packages = readdirSync(join(root, "packages"));
const invalid = packages.filter((name) => JSON.parse(readFileSync(join(root, "packages", name, "package.json"), "utf8")).license !== "MIT");
if (invalid.length) throw new Error(`Packages missing MIT license: ${invalid.join(", ")}`);
const notices = readFileSync(join(root, "THIRD_PARTY_NOTICES.md"), "utf8");
for (const project of ["Tone UI", "shadcn/ui", "Ant Design", "ab53e32b0b7f7c818d05b0ff52fe83e9e0833479", "c666d3cf934de461faf5ebfb24717cf06ab3bbd5", "d5092225963b905f7fcfff2469b3c50d91fa5636", "Lucide", "ISC License", "Cole Bemis"]) {
  if (!notices.includes(project)) throw new Error(`Missing attribution entry: ${project}`);
}
console.log(`License declarations verified for ${packages.length} Axiom packages; 3 reference projects and Lucide icon notices attributed.`);
