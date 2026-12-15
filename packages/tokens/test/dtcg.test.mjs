/** @file dtcg.test.mjs @author zhaoxiaowei @date 2026/12/15 */
import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";

const dtcg = JSON.parse(readFileSync(new URL("../dist/tokens.dtcg.json", import.meta.url), "utf8"));
const values = Object.values(dtcg.color).flatMap((steps) => Object.values(steps));

test("DTCG color export uses structured OKLCH values", () => {
  assert.ok(values.length >= 250);
  assert.equal(values.every((token) => token.$type === "color" && token.$value.colorSpace === "oklch" && token.$value.components.length === 3 && typeof token.$value.alpha === "number"), true);
});
