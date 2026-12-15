/** @file icons.test.mjs @author zhaoxiaowei @date 2026/12/15 */
import assert from "node:assert/strict";
import test from "node:test";
import { ICON_NAMES, iconToSvg } from "../dist/index.js";

test("icon vocabulary is complete and markup-safe", () => {
  assert.ok(ICON_NAMES.length >= 36);
  assert.match(iconToSvg("search", 20, "搜索"), /aria-label="搜索"/);
  assert.match(iconToSvg("search"), /aria-hidden="true"/);
});
