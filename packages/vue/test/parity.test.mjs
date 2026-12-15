/** @file parity.test.mjs @author zhaoxiaowei @date 2026/12/15 */
import assert from "node:assert/strict";
import test from "node:test";
import { createSSRApp, h } from "vue";
import { renderToString } from "vue/server-renderer";
import { componentCatalog } from "../../registry/dist/index.js";
import * as Axiom from "../dist/index.js";

test("Vue exports a native component for every published catalog entry", () => {
  const missing = componentCatalog.filter((item) => !(`Axiom${item.name}` in Axiom)).map((item) => item.name);
  assert.deepEqual(missing, []);
});

test("advanced Vue composition primitives render SSR semantics", async () => {
  const html = await renderToString(createSSRApp({ render: () => h("div", [
    h(Axiom.AxiomTabs, { modelValue: "a", items: [{ id: "a", label: "概览", content: "内容" }, { id: "b", label: "设置" }] }),
    h(Axiom.AxiomApprovalRequest, { title: "允许读取文件？" }),
    h(Axiom.AxiomExecutionTimeline, { steps: [{ id: "1", label: "读取文件", state: "success" }] }),
  ]) }));
  assert.match(html, /role="tablist"/);
  assert.equal((html.match(/class="ax-tabs"/g) ?? []).length, 1);
  assert.match(html, /允许读取文件？/);
  assert.match(html, /读取文件/);
});
