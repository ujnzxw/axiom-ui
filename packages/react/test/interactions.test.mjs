/** @file interactions.test.mjs @author zhaoxiaowei @date 2026/12/15 */
import assert from "node:assert/strict";
import test from "node:test";
import { JSDOM } from "jsdom";

const dom = new JSDOM("<!doctype html><div id='root'></div>");
globalThis.window = dom.window; globalThis.document = dom.window.document; globalThis.HTMLElement = dom.window.HTMLElement;
globalThis.KeyboardEvent = dom.window.KeyboardEvent; globalThis.MouseEvent = dom.window.MouseEvent; globalThis.IS_REACT_ACT_ENVIRONMENT = true;
Object.defineProperty(globalThis, "navigator", { configurable: true, value: dom.window.navigator });
const React = await import("react");
const { createRoot } = await import("react-dom/client");
const { Button, CodeBlock, Combobox, Composer, Dialog, FileUpload, IconButton, Tabs, Tooltip } = await import("../dist/index.js");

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

test("Tabs keeps DOM ids unique, skips disabled items and supports Home and End", async () => {
  function Group() { return React.createElement("div", null, React.createElement(Tabs, { label: "First", value: "a", onChange: () => {}, items: [{ id: "a", label: "A" }, { id: "b", label: "B" }] }), React.createElement(Tabs, { label: "Second", value: "a", onChange: () => {}, items: [{ id: "a", label: "A" }, { id: "b", label: "B" }] })); }
  function Harness() { const [value, setValue] = React.useState("one"); return React.createElement(Tabs, { value, onChange: setValue, items: [{ id: "one", label: "第一" }, { id: "skip", label: "禁用", disabled: true }, { id: "two", label: "第二" }] }); }
  const hosts = [document.createElement("div"), document.createElement("div")]; hosts.forEach((host) => document.body.append(host));
  const roots = hosts.map((host) => createRoot(host));
  await React.act(async () => { roots[0].render(React.createElement(Group)); roots[1].render(React.createElement(Harness)); });
  const ids = [...document.querySelectorAll('[role="tablist"]')].map((list) => list.querySelector('[role="tab"]')?.id);
  assert.equal(new Set(ids).size, ids.length);
  const tabs = [...hosts[1].querySelectorAll('[role="tab"]')]; tabs[0].focus();
  await React.act(async () => { tabs[0].dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true })); });
  assert.equal(hosts[1].querySelector('[aria-selected="true"]')?.textContent, "第二");
  await React.act(async () => { tabs[2].dispatchEvent(new KeyboardEvent("keydown", { key: "Home", bubbles: true })); });
  assert.equal(hosts[1].querySelector('[aria-selected="true"]')?.textContent, "第一");
  await React.act(async () => roots.forEach((root) => root.unmount())); hosts.forEach((host) => host.remove());
});

test("Combobox filters, handles arrows and Enter, and exposes listbox relationships", async () => {
  function Harness() { const [value, setValue] = React.useState(""); return React.createElement(Combobox, { label: "选择服务", value, onValueChange: setValue, options: [{ value: "alpha", label: "Alpha" }, { value: "beta", label: "Beta", disabled: true }, { value: "gamma", label: "Gamma" }] }); }
  const host = document.createElement("div"); document.body.append(host); const root = createRoot(host);
  await React.act(async () => root.render(React.createElement(Harness)));
  const input = host.querySelector('[role="combobox"]');
  assert.equal(input.getAttribute("aria-expanded"), "false");
  await React.act(async () => { input.focus(); Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set.call(input, "Ga"); input.dispatchEvent(new window.Event("input", { bubbles: true })); });
  assert.equal(host.querySelector("input")?.value, "Ga");
  assert.equal(host.querySelectorAll('[role="option"]').length, 1);
  assert.equal(input.getAttribute("aria-expanded"), "true");
  await React.act(async () => { input.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true })); });
  assert.equal(input.value, "Gamma");
  assert.equal(input.getAttribute("aria-expanded"), "false");
  assert.equal(host.querySelector('[role="listbox"]'), null);
  await React.act(async () => root.unmount()); host.remove();
});

test("Tooltip describes its trigger and closes on Escape", async () => {
  const host = document.createElement("div"); document.body.append(host); const root = createRoot(host);
  await React.act(async () => root.render(React.createElement(Tooltip, { label: "保存当前设置" }, React.createElement(Button, null, "保存"))));
  const trigger = host.querySelector("button"); const tooltip = host.querySelector('[role="tooltip"]');
  assert.equal(tooltip?.getAttribute("id")?.length > 0, true);
  assert.equal(trigger?.getAttribute("aria-describedby"), tooltip?.id);
  await React.act(async () => { trigger.focus(); });
  assert.equal(tooltip.hasAttribute("data-open"), true);
  await React.act(async () => { document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true })); });
  assert.equal(tooltip.hasAttribute("data-open"), false);
  await React.act(async () => root.unmount()); host.remove();
});

test("CodeBlock copies the exact source and reports success", async () => {
  let copied = ""; Object.defineProperty(window.navigator, "clipboard", { configurable: true, value: { writeText: async (value) => { copied = value; } } });
  const host = document.createElement("div"); document.body.append(host); const root = createRoot(host);
  await React.act(async () => root.render(React.createElement(CodeBlock, { copyable: true, language: "ts" }, "const answer = 42;")));
  const button = host.querySelector(".ax-code-copy");
  await React.act(async () => { button.click(); await Promise.resolve(); });
  assert.equal(copied, "const answer = 42;");
  assert.equal(button.textContent, "已复制");
  assert.match(host.querySelector('[role="status"]')?.textContent ?? "", /已复制/);
  await React.act(async () => root.unmount()); host.remove();
});

test("FileUpload marks drag state and delivers dropped files", async () => {
  const received = []; const host = document.createElement("div"); document.body.append(host); const root = createRoot(host);
  await React.act(async () => root.render(React.createElement(FileUpload, { title: "上传材料", onFiles: (files) => received.push(files) })));
  const label = host.querySelector("label");
  await React.act(async () => { label.dispatchEvent(new window.Event("dragenter", { bubbles: true })); });
  assert.equal(label.classList.contains("ax-file-upload--dragging"), true);
  const files = { length: 1, 0: new window.File(["body"], "note.txt", { type: "text/plain" }) };
  const drop = new window.Event("drop", { bubbles: true, cancelable: true }); Object.defineProperty(drop, "dataTransfer", { value: { files } });
  await React.act(async () => { label.dispatchEvent(drop); });
  assert.equal(drop.defaultPrevented, true); assert.equal(received[0], files); assert.equal(label.classList.contains("ax-file-upload--dragging"), false);
  await React.act(async () => root.unmount()); host.remove();
});
