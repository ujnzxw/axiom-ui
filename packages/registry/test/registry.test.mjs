/** @file registry.test.mjs @author zhaoxiaowei @date 2026/12/15 */
import assert from "node:assert/strict";
import test from "node:test";
import { catalogStats, componentCatalog, getComponent, searchComponents } from "../dist/index.js";
test("catalog exposes every required framework and meaningful a11y metadata", () => {
  assert.ok(catalogStats.total >= 150);
  assert.equal(componentCatalog.every((item) => item.frameworks.join(",") === "react,vue" && item.accessibility.length > 0), true);
  assert.equal(getComponent("data-table")?.name, "DataTable");
  assert.ok(searchComponents("approval", "ai").some((item) => item.name === "ApprovalRequest"));
});

test("advanced capabilities carry package provenance, boundaries and honest maturity", () => {
  const names = new Set(componentCatalog.map((item) => item.name));
  assert.equal(names.size, componentCatalog.length, "duplicate logical entries would inflate the catalog");
  for (const name of ["LineChart", "MarkdownViewer", "DockLayout", "ShortcutRecorder", "NotificationCenter", "MemoryInspector", "DiffViewer", "NumberStepper", "DataGrid"]) {
    const item = componentCatalog.find((entry) => entry.name === name);
    assert.ok(item);
    assert.equal(item.status, "beta");
    assert.equal(item.consumerMigration, "none");
    assert.ok(item.source && item.research && item.headless && item.tests.length && item.limitations);
  }
  assert.deepEqual(componentCatalog.find((item) => item.name === "LineChart")?.themes, ["default", "monochrome", "sand", "slate", "light", "dark"]);
  assert.ok(componentCatalog.find((item) => item.name === "CodeBlock")?.alsoAvailableIn?.includes("@ujnzxw/axiom-markdown/react"));
});

test("catalog maturity reflects verified coverage instead of a uniform stable label", () => {
  const states = new Set(componentCatalog.map((item) => item.status));
  assert.ok(states.has("stable")); assert.ok(states.has("beta"));
  assert.equal(componentCatalog.find((item) => item.name === "Combobox")?.status, "stable");
  assert.equal(componentCatalog.find((item) => item.name === "Dialog")?.status, "beta");
  assert.ok(componentCatalog.find((item) => item.name === "Tooltip")?.accessibility.some((item) => item.includes("aria-describedby")));
});
