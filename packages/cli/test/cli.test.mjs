/** @file cli.test.mjs @author zhaoxiaowei @date 2026/12/15 */
import assert from "node:assert/strict";
import test from "node:test";
import { mkdtempSync, existsSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { runCli } from "../dist/index.js";

test("doctor, tokens and components commands have real outputs", () => {
  assert.equal(runCli(["doctor"]).code, 0);
  assert.match(runCli(["tokens"]).stdout, /Themes: default, monochrome, sand, slate/);
  assert.match(runCli(["components", "approval", "--category", "ai"]).stdout, /ApprovalRequest/);
});
test("sync writes a versioned, checksummed catalog into a consumer project", () => {
  const target = mkdtempSync(join(tmpdir(), "axiom-sync-")); const result = runCli(["sync", "--to", target]);
  assert.equal(result.code, 0); assert.equal(existsSync(join(target, ".axiom", "catalog.json")), true); assert.equal(existsSync(join(target, ".axiom", "manifest.json")), true);
  const manifest = JSON.parse(readFileSync(join(target, ".axiom", "manifest.json"), "utf8"));
  assert.match(manifest.skillSha256, /^[a-f0-9]{64}$/);
  assert.equal(existsSync(join(target, ".axiom", "skills", "axiom-ui", "SKILL.md")), true);
});
