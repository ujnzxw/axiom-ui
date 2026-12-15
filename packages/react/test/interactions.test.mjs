/** @file interactions.test.mjs @author zhaoxiaowei @date 2026/12/15 */
import assert from "node:assert/strict";
import test from "node:test";
import { JSDOM } from "jsdom";

const dom = new JSDOM("<!doctype html><div id='root'></div>");
globalThis.window = dom.window; globalThis.document = dom.window.document; globalThis.HTMLElement = dom.window.HTMLElement;
globalThis.KeyboardEvent = dom.window.KeyboardEvent; globalThis.MouseEvent = dom.window.MouseEvent; globalThis.IS_REACT_ACT_ENVIRONMENT = true;
const React = await import("react");
const { createRoot } = await import("react-dom/client");
const { Tabs, Composer, IconButton, Dialog } = await import("../dist/index.js");

test("Tabs uses roving focus and arrow keys", async () => {
  function Harness() { const [value, setValue] = React.useState("one"); return React.createElement(Tabs, { value, onChange: setValue, items: [{ id: "one", label: "第一" }, { id: "two", label: "第二" }] }); }
  const host = document.createElement("div"); document.body.append(host); const root = createRoot(host);
  await React.act(async () => root.render(React.createElement(Harness)));
  const tabs = [...host.querySelectorAll('[role="tab"]')]; tabs[0].focus();
  await React.act(async () => { tabs[0].dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true })); });
  assert.equal(host.querySelector('[role="tab"][aria-selected="true"]')?.textContent, "第二");
  assert.equal(document.activeElement?.textContent, "第二");
  await React.act(async () => root.unmount()); host.remove();
});

test("Composer respects IME composition and submits committed text", async () => {
  const submissions = []; function Harness() { const [value, setValue] = React.useState("你好"); return React.createElement(Composer, { value, onValueChange: setValue, onSubmit: (text) => submissions.push(text) }); }
  const host = document.createElement("div"); document.body.append(host); const root = createRoot(host);
  await React.act(async () => root.render(React.createElement(Harness)));
  const textarea = host.querySelector("textarea");
  await React.act(async () => { textarea.dispatchEvent(new window.Event("compositionstart", { bubbles: true })); textarea.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true })); });
  assert.equal(submissions.length, 0);
  await React.act(async () => { textarea.dispatchEvent(new window.Event("compositionend", { bubbles: true })); textarea.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true })); });
  assert.deepEqual(submissions, ["你好"]);
  await React.act(async () => root.unmount()); host.remove();
});

test("IconButton always exposes its accessible name", async () => {
  const host = document.createElement("div"); const root = createRoot(host);
  await React.act(async () => root.render(React.createElement(IconButton, { icon: "settings", label: "打开设置" })));
  assert.equal(host.querySelector("button")?.getAttribute("aria-label"), "打开设置");
  await React.act(async () => root.unmount());
});

test("Dialog enters the native modal top layer instead of rendering a non-modal open attribute", async () => {
  const proto = window.HTMLDialogElement?.prototype;
  assert.ok(proto);
  const originalShow = proto.showModal; const originalClose = proto.close; let shown = 0; let closed = 0;
  proto.showModal = function () { shown += 1; this.setAttribute("open", ""); };
  proto.close = function () { closed += 1; this.removeAttribute("open"); };
  const host = document.createElement("div"); const root = createRoot(host);
  await React.act(async () => root.render(React.createElement(Dialog, { open: true, title: "确认操作" }, "内容")));
  assert.equal(shown, 1);
  assert.equal(host.querySelector("dialog")?.getAttribute("aria-labelledby")?.length > 0, true);
  await React.act(async () => root.render(React.createElement(Dialog, { open: false, title: "确认操作" }, "内容")));
  assert.equal(closed, 1);
  proto.showModal = originalShow; proto.close = originalClose; await React.act(async () => root.unmount()); host.remove();
});
