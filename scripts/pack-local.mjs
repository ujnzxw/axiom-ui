/**
 * @file pack-local.mjs
 * @author zhaoxiaowei
 * @date 2026/12/15
 * @responsibility Produce deterministic local tarballs for offline cross-repository consumption.
 */
import { createHash } from "node:crypto";
import { mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const releases = join(root, "releases");
mkdirSync(releases, { recursive: true });
for (const file of readdirSync(releases)) if (file.endsWith(".tgz")) rmSync(join(releases, file));
const version = JSON.parse(readFileSync(join(root, "package.json"), "utf8")).version;
for (const name of readdirSync(join(root, "packages")).sort()) {
  const result = spawnSync("pnpm", ["--filter", `@ujnzxw/axiom-${name}`, "pack", "--pack-destination", releases], { cwd: root, encoding: "utf8" });
  if (result.status !== 0) { process.stderr.write(result.stderr || result.stdout); process.exit(result.status ?? 1); }
}
const files = readdirSync(releases).filter((file) => file.endsWith(".tgz")).sort();
const checksums = Object.fromEntries(files.map((file) => [file, createHash("sha256").update(readFileSync(join(releases, file))).digest("hex")]));
writeFileSync(join(releases, "checksums.json"), JSON.stringify({ version, generatedFrom: "pnpm-workspace", files: checksums }, null, 2) + "\n");
for (const file of files) console.log(`${file}  ${checksums[file].slice(0, 16)}…`);
