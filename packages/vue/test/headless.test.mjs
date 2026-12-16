/** @file headless.test.mjs @author zhaoxiaowei @date 2026/12/16 @responsibility Verify Vue headless exports retain native roles while leaving presentation to the caller. */
import assert from "node:assert/strict";
import test from "node:test";
import { createSSRApp, h } from "vue";
import { renderToString } from "vue/server-renderer";
import * as Headless from "../dist/headless.js";

test("Vue headless controls render native semantics without Axiom visual classes", async () => {
  const html = await renderToString(createSSRApp({ render: () => h("div", { class: "host-shell" }, [
    h(Headless.AxiomCheckbox, { modelValue: false, class: "host-check" }, () => "接受条件"),
    h(Headless.AxiomRadio, { modelValue: "a", value: "a", name: "mode", class: "host-radio" }, () => "模式甲"),
    h(Headless.AxiomSwitch, { modelValue: true, label: "立即生效", trackClass: "host-track" }),
    h(Headless.AxiomInput, { modelValue: "文本", class: "host-input" }),
    h(Headless.AxiomSelect, { modelValue: "a", class: "host-select" }, () => h("option", { value: "a" }, "甲")),
    h(Headless.AxiomTextarea, { modelValue: "内容", class: "host-textarea" }),
  ]) }));
  assert.match(html, /type="checkbox"/);
  assert.match(html, /type="radio"/);
  assert.match(html, /role="switch"/);
  assert.match(html, /class="host-input"/);
  assert.match(html, /class="host-select"/);
  assert.match(html, /class="host-textarea"/);
  assert.doesNotMatch(html, /class="[^"]*\bax-/);
});

test("Vue headless overlays and tabs preserve roles and caller-owned classes", async () => {
  const html = await renderToString(createSSRApp({ render: () => h("div", null, [
    h(Headless.AxiomDialog, { open: true, title: "确认", rootClass: "host-dialog", headerClass: "host-header", bodyClass: "host-body" }, () => "内容"),
    h(Headless.AxiomTooltip, { label: "补充说明", class: "host-anchor", panelClass: "host-panel" }, () => h("button", { type: "button" }, "目标")),
    h(Headless.AxiomMenu, { label: "操作", class: "host-menu", items: [{ id: "open", label: "打开" }] }),
    h(Headless.AxiomTabs, { label: "视图", items: [{ id: "a", label: "概览", content: "甲" }], modelValue: "a", tablistClass: "host-list", tabClass: "host-tab", panelClass: "host-panel-content" }),
  ]) }));
  assert.match(html, /<dialog[^>]*class="host-dialog"/);
  assert.match(html, /role="tooltip"[^>]*class="host-panel"/);
  assert.match(html, /<div role="menu"[^>]*class="host-menu"/);
  assert.match(html, /<button[^>]*class="host-tab"[^>]*role="tab"/);
  assert.doesNotMatch(html, /class="[^"]*\bax-(?:dialog|tooltip|menu|tabs|tab|check|input|select|textarea|switch)(?:\b|--)/);
});
