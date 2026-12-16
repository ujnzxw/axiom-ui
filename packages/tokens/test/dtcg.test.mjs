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

test("DTCG exposes layout, motion, typography and component tokens with their types", () => {
  assert.equal(dtcg.breakpoint.wide.$type, "dimension");
  assert.equal(dtcg.motion.enter.$type, "duration");
  assert.equal(dtcg.motion["ease-out"].$type, "cubicBezier");
  assert.equal(dtcg.shadow.sm.$type, "shadow");
  assert.equal(dtcg.font.text.body.$type, "typography");
  assert.equal(dtcg.component["button-gap"].$type, "string");
});

test("advanced shape, inset shadow and chart tokens retain their design types", () => {
  assert.equal(dtcg.shape.squircle.$type, "string");
  assert.equal(dtcg.radius.circle.$type, "dimension");
  assert.equal(dtcg.shadow["inset-subtle"].$type, "shadow");
  assert.equal(dtcg.shadow["inset-subtle"].$value.inset, true);
  assert.equal(dtcg.shadow.invalid.$type, "shadow");
  assert.equal(dtcg.chart["height-md"].$type, "dimension");
  assert.equal(dtcg.chart["line-smooth"].$type, "number");
  assert.equal(dtcg.chart["animation-duration"].$type, "duration");
});
