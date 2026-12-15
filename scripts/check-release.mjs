/**
 * @file check-release.mjs
 * @author zhaoxiaowei
 * @date 2026/12/15
 * @responsibility Validate local package tarballs and their checksum manifest.
 */
import { createHash } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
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
if (Object.keys(manifest.files).length !== 9) throw new Error("Expected 9 Axiom tarballs.");
console.log(`Verified ${Object.keys(manifest.files).length} tarballs against checksums.json.`);
