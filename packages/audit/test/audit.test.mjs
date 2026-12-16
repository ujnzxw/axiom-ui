/** @file audit.test.mjs @author zhaoxiaowei @date 2026/12/15 */
import assert from "node:assert/strict";
import test from "node:test";
import { mkdtempSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { auditPaths, auditText } from "../dist/index.js";

test("CSS audit catches raw color and typography", () => {
  const findings = auditText("Card.css", ".x { color: #ff00aa; font-size: 17px; padding: 13px; border-radius: 17px; }");
  assert.deepEqual(findings.map((item) => item.ruleId).sort(), ["token/no-literal-color","token/no-raw-font-size","token/no-raw-radius","token/no-raw-spacing"]);
});
test("TSX and Vue audits catch unnamed icon controls", () => {
  const tsx = auditText("Button.tsx", "export const X = () => <IconButton icon=\"x\" />;");
  assert.equal(tsx.some((item) => item.ruleId === "a11y/icon-button-name"), true);
  const vue = auditText("View.vue", "<template><button><AppIcon name=\"x\" /></button></template>");
  assert.equal(vue.some((item) => item.ruleId === "a11y/icon-button-name"), true);
});
test("audit resolves ignores and baselines explicitly", () => {
  const root = mkdtempSync(join(tmpdir(), "axiom-audit-")); writeFileSync(join(root, "View.vue"), "<template><button><AppIcon name=\"x\" /></button></template>");
  const raw = auditPaths([root], { root }); const fingerprint = `${raw.findings[0].ruleId}|${raw.findings[0].file}|${raw.findings[0].line}|${raw.findings[0].column}`;
  const suppressed = auditPaths([root], { root, baseline: [fingerprint] });
  assert.equal(raw.counts.error, 1); assert.equal(suppressed.findings.length, 0);
});

test("external import rules are optional and support subpaths", () => {
  const sample = 'import {Page} from "@workspace/private/page"';
  assert.equal(auditText("view.ts",sample).length,0);
  assert.equal(auditText("view.ts",sample,{forbiddenImports:["@workspace/private"]})[0].ruleId,"architecture/no-business-import");
});
