/** @file components.test.mjs @author zhaoxiaowei @date 2026/12/15 */
import assert from "node:assert/strict";
import test from "node:test";
import { JSDOM } from "jsdom";
import { createSSRApp, h } from "vue";
import { renderToString } from "vue/server-renderer";
import * as Axiom from "../dist/index.js";

const dom = new JSDOM("<!doctype html><div id='app'></div>");
globalThis.window = dom.window; globalThis.document = dom.window.document;

test("Vue primitives emit accessible native markup", async () => {
  const html = await renderToString(createSSRApp({ render: () => h("div", [h(Axiom.AxiomIconButton, { icon: "search", label: "搜索" }), h(Axiom.AxiomRuntimeStatus, { state: "waiting-approval" }), h(Axiom.AxiomDataTable, { caption: "工单", rows: [], columns: [{ key: "id", header: "编号" }], rowKey: "id" })]) }));
  assert.match(html, /aria-label="搜索"/);
  assert.match(html, /等待用户授权/);
  assert.match(html, /<caption class="ax-sr-only">工单<\/caption>/);
});
