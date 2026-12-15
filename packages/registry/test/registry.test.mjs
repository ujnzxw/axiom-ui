/** @file registry.test.mjs @author zhaoxiaowei @date 2026/12/15 */
import assert from "node:assert/strict";
import test from "node:test";
import { catalogStats, componentCatalog, getComponent, searchComponents } from "../dist/index.js";
test("catalog exposes every required framework and meaningful a11y metadata", () => {
  assert.ok(catalogStats.total >= 60);
  assert.equal(componentCatalog.every((item) => item.frameworks.join(",") === "react,vue" && item.accessibility.length > 0), true);
  assert.equal(getComponent("data-table")?.name, "DataTable");
  assert.ok(searchComponents("approval", "ai").some((item) => item.name === "ApprovalRequest"));
});
