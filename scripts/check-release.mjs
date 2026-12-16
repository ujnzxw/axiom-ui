/**
 * @file check-release.mjs
 * @author zhaoxiaowei
 * @date 2026/12/15
 * @responsibility Validate local package tarballs and their checksum manifest.
 */
import { createHash } from "node:crypto";
import { readdirSync, existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const manifestPath = join(root, "releases/checksums.json");
if (!existsSync(manifestPath)) throw new Error("Run pnpm pack:local first.");
const manifest = JSON.parse(readFileSync(manifestPath, "utf8"));
for (const [file, expected] of Object.entries(manifest.files)) {
  const actual = createHash("sha256").update(readFileSync(join(root, "releases", file))).digest("hex");
  if (actual !== expected) throw new Error(`Checksum mismatch for ${file}`);
}
const expectedNames = readdirSync(join(root, "packages")).map((name) => {
  const pkg = JSON.parse(readFileSync(join(root,"packages",name,"package.json"),"utf8"));
  if (pkg.version !== manifest.version) throw new Error("Version drift: " + pkg.name);
  return pkg.name.slice(1).replace("/", "-") + "-" + pkg.version + ".tgz";
}).sort();
for (const files of [Object.keys(manifest.files), readdirSync(join(root,"releases")).filter(file => file.endsWith(".tgz"))]) {
  if (JSON.stringify(files.sort()) !== JSON.stringify(expectedNames)) throw new Error("Incomplete or unexpected tarball set");
}
console.log(`Verified ${Object.keys(manifest.files).length} tarballs against checksums.json.`);
