/** @file icons.test.mjs @author zhaoxiaowei @date 2026/12/15 */
import assert from "node:assert/strict";
import test from "node:test";
import { ICON_NAMES, iconToSvg } from "../dist/index.js";

test("icon vocabulary is complete and markup-safe", () => {
  assert.equal(ICON_NAMES.length, 127);
  assert.match(iconToSvg("search", 20, "搜索"), /aria-label="搜索"/);
  assert.match(iconToSvg("search"), /aria-hidden="true"/);
  assert.match(iconToSvg("calendar"), /<path d="M8 2v3"/);
  assert.match(iconToSvg("filter"), /<path d="M10 20/);
  assert.match(iconToSvg("pin-filled"), /fill="currentColor"/);
  assert.match(iconToSvg("settings-2"), /<circle cx="17" cy="17" r="3"\/>/);
});
