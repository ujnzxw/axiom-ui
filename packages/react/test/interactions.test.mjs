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
const { Button, CodeBlock, Combobox, CommandPalette, Composer, ContextMenu, DateRangePicker, Dialog, FileUpload, HoverCard, IconButton, Popover, RichTextEditor, sanitizeRichText, Tabs, Tooltip, TreeSelect, VirtualDataGrid } = await import("../dist/index.js");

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

test("Popover toggles, dismisses outside and restores trigger focus on Escape", async () => {
  const host = document.createElement("div"); document.body.append(host); const root = createRoot(host);
  await React.act(async () => root.render(React.createElement(Popover, { trigger: React.createElement(Button, null, "筛选"), label: "筛选说明" }, React.createElement("p", null, "仅显示进行中"))));
  const trigger = host.querySelector("button");
  assert.equal(host.querySelector('[role="dialog"]'), null);
  await React.act(async () => { trigger.click(); });
  assert.equal(host.querySelector('[role="dialog"]')?.textContent, "仅显示进行中");
  assert.equal(trigger.getAttribute("aria-expanded"), "true");
  await React.act(async () => { document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true })); });
  assert.equal(host.querySelector('[role="dialog"]'), null); assert.equal(document.activeElement, trigger);
  await React.act(async () => { trigger.click(); });
  assert.equal(host.querySelector('[role="dialog"]')?.textContent, "仅显示进行中");
  await React.act(async () => { document.body.dispatchEvent(new MouseEvent("mousedown", { bubbles: true })); });
  assert.equal(host.querySelector('[role="dialog"]'), null);
  await React.act(async () => root.unmount()); host.remove();
});

test("HoverCard delays hover, describes its trigger and closes with Escape", async () => {
  const host = document.createElement("div"); document.body.append(host); const root = createRoot(host);
  await React.act(async () => root.render(React.createElement(HoverCard, { trigger: React.createElement(Button, null, "版本"), showDelay: 5, closeDelay: 5 }, "版本详情")));
  const trigger = host.querySelector("button"); const anchor = host.querySelector(".ax-hover-card__anchor");
  assert.equal(trigger.hasAttribute("aria-describedby"), false);
  await React.act(async () => { anchor.dispatchEvent(new MouseEvent("mouseover", { bubbles: true })); await new Promise((resolve) => setTimeout(resolve, 12)); });
  const card = host.querySelector('[role="tooltip"]'); assert.equal(card?.textContent, "版本详情"); assert.equal(trigger.getAttribute("aria-describedby"), card.id);
  await React.act(async () => { trigger.focus(); document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true })); });
  assert.equal(host.querySelector('[role="tooltip"]'), null); assert.equal(document.activeElement, trigger);
  await React.act(async () => root.unmount()); host.remove();
});

test("ContextMenu opens at cursor, skips disabled items, selects and restores focus", async () => {
  const host = document.createElement("div"); document.body.append(host); const root = createRoot(host); let chosen = "";
  const items = [{ id: "copy", label: "复制", onSelect: () => { chosen = "copy"; } }, { id: "skip", label: "不可用", disabled: true }, { id: "delete", label: "删除", danger: true, onSelect: () => { chosen = "delete"; } }];
  await React.act(async () => root.render(React.createElement(ContextMenu, { items, label: "项目操作" }, React.createElement("button", { type: "button" }, "目标"))));
  const target = host.querySelector("button"); target.focus();
  await React.act(async () => { target.dispatchEvent(new MouseEvent("contextmenu", { bubbles: true, cancelable: true, clientX: 40, clientY: 60 })); });
  const menu = host.querySelector('[role="menu"]'); const options = [...host.querySelectorAll('[role="menuitem"]')];
  assert.equal(menu?.getAttribute("aria-label"), "项目操作"); assert.equal(options.length, 3); assert.equal(document.activeElement, options[0]);
  options[0].dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowDown", bubbles: true })); assert.equal(document.activeElement, options[2]);
  options[2].dispatchEvent(new KeyboardEvent("keydown", { key: "Home", bubbles: true })); assert.equal(document.activeElement, options[0]);
  await React.act(async () => { options[0].click(); }); assert.equal(chosen, "copy"); assert.equal(host.querySelector('[role="menu"]'), null); assert.equal(document.activeElement, target);
  await React.act(async () => root.unmount()); host.remove();
});

test("CommandPalette filters groups, skips disabled commands and executes with Enter", async () => {
  const proto = window.HTMLDialogElement?.prototype; const shown = proto?.showModal; const closed = proto?.close;
  if (proto) { proto.showModal = function () { this.setAttribute("open", ""); }; proto.close = function () { this.removeAttribute("open"); }; }
  const host = document.createElement("div"); document.body.append(host); const root = createRoot(host); let selected = ""; let calls = 0;
  const commands = [{ id: "new", label: "新建项目", group: "项目", shortcut: "⌘N", onSelect: () => { selected = "new"; } }, { id: "skip", label: "归档全部", group: "项目", disabled: true, onSelect: () => { selected = "skip"; } }, { id: "copy", label: "复制链接", group: "视图", keywords: ["share"], onSelect: () => { selected = "copy"; } }];
  await React.act(async () => { root.render(React.createElement(CommandPalette, { open: true, commands, onClose: () => { calls += 1; } })); await Promise.resolve(); });
  const input = host.querySelector('[role="combobox"]'); const options = [...host.querySelectorAll('[role="option"]')];
  assert.equal(options.length, 3); assert.equal(host.querySelectorAll('[role="group"]').length, 2); assert.equal(host.querySelector('[aria-selected="true"]')?.textContent?.includes("新建项目"), true);
  await React.act(async () => { input.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowDown", bubbles: true })); });
  assert.equal(input.getAttribute("aria-activedescendant")?.endsWith("-2"), true);
  await React.act(async () => { Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set.call(input, "share"); input.dispatchEvent(new window.Event("input", { bubbles: true })); });
  assert.equal(host.querySelectorAll('[role="option"]').length, 1); assert.equal(host.querySelector('[role="option"]')?.textContent?.includes("复制链接"), true);
  await React.act(async () => { input.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true })); });
  assert.equal(selected, "copy"); assert.equal(calls, 1);
  if (proto) { if (shown) proto.showModal = shown; else delete proto.showModal; if (closed) proto.close = closed; }
  await React.act(async () => root.unmount()); host.remove();
});

test("DateRangePicker selects a range, disables dates and closes with Escape", async () => {
  const host = document.createElement("div"); document.body.append(host); const root = createRoot(host); const changes = [];
  await React.act(async () => root.render(React.createElement(DateRangePicker, { defaultValue: { start: "2026-12-10", end: "" }, disabledDates: ["2026-12-12"], onChange: (value) => changes.push(value) })));
  const trigger = host.querySelector(".ax-date-picker__trigger"); await React.act(async () => { trigger.click(); });
  assert.equal(host.querySelector('[role="dialog"]')?.getAttribute("aria-label"), "选择日期范围");
  assert.equal(host.querySelector('[aria-label="2026-12-12"]').disabled, true);
  await React.act(async () => { host.querySelector('[aria-label="2026-12-15"]').click(); });
  assert.deepEqual(changes.at(-1), { start: "2026-12-10", end: "2026-12-15" });
  await React.act(async () => { trigger.click(); });
  await React.act(async () => { host.querySelector('[role="dialog"]').dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true })); await new Promise((resolve) => setTimeout(resolve, 5)); });
  assert.equal(host.querySelector('[role="dialog"]'), null); assert.equal(document.activeElement, trigger);
  await React.act(async () => root.unmount()); host.remove();
});

test("TreeSelect filters nodes, expands hierarchy and emits the selected node", async () => {
  const host = document.createElement("div"); document.body.append(host); const root = createRoot(host); let selected = null;
  const nodes = [{ id: "root", label: "研究", children: [{ id: "notes", label: "阅读笔记" }, { id: "draft", label: "待验证假设" }] }, { id: "off", label: "归档", disabled: true }];
  await React.act(async () => root.render(React.createElement(TreeSelect, { nodes, defaultExpanded: ["root"], onChange: (value) => { selected = value; } })));
  await React.act(async () => { host.querySelector(".ax-tree-select__trigger").click(); });
  assert.equal(host.querySelectorAll('[role="treeitem"]').length, 4);
  const input = host.querySelector('input[role]') ?? host.querySelector('input[type="search"]');
  await React.act(async () => { Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set.call(input, "假设"); input.dispatchEvent(new window.Event("input", { bubbles: true })); });
  assert.equal(host.querySelectorAll('[role="treeitem"]').length, 2);
  await React.act(async () => { host.querySelector('[data-node-id="draft"]').click(); await new Promise((resolve) => setTimeout(resolve, 5)); });
  assert.equal(selected, "draft"); assert.equal(host.querySelector(".ax-tree-select__panel"), null); assert.equal(document.activeElement, host.querySelector(".ax-tree-select__trigger"));
  await React.act(async () => root.unmount()); host.remove();
});

test("VirtualDataGrid renders a bounded window, scrolls and selects rows by keyboard", async () => {
  const host = document.createElement("div"); document.body.append(host); const root = createRoot(host); let selected = "";
  const rows = Array.from({ length: 1000 }, (_, index) => ({ id: "R" + index, name: "资料 " + index }));
  await React.act(async () => root.render(React.createElement(VirtualDataGrid, { rows, columns: [{ key: "id", header: "编号", width: 80 }, { key: "name", header: "名称" }], rowHeight: 20, height: 100, overscan: 1, rowKey: (row) => row.id, onSelect: (key) => { selected = key; } })));
  const grid = host.querySelector('[role="grid"]'); assert.equal(grid.getAttribute("aria-rowcount"), "1001");
  assert.equal(host.querySelectorAll('[role="row"][data-row]').length, 7); assert.equal(host.querySelector('[data-row="0"]').getAttribute("aria-selected"), "false");
  const viewport = host.querySelector(".ax-virtual-grid__viewport"); viewport.scrollTop = 2000;
  await React.act(async () => { viewport.dispatchEvent(new window.Event("scroll", { bubbles: true })); });
  const indexes = [...host.querySelectorAll("[data-row]")].map((node) => Number(node.getAttribute("data-row")));
  assert.equal(indexes[0], 99); assert.equal(indexes.at(-1), 105);
  const row = host.querySelector('[data-row="99"]'); row.focus();
  await React.act(async () => { row.click(); }); assert.equal(selected, "R99");
  await React.act(async () => { row.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowDown", bubbles: true })); await new Promise((resolve) => setTimeout(resolve, 5)); });
  assert.equal(selected, "R100");
  await React.act(async () => root.unmount()); host.remove();
});

test("RichTextEditor sanitizes initial HTML and every emitted update", async () => {
  const dirty = '<p onclick="steal()">Safe <strong>text</strong><script>alert(1)</script><img src=x onerror="steal()"><a href="javascript:steal()">link</a></p>';
  const safe = sanitizeRichText(dirty);
  assert.equal(safe.html, "<p>Safe <strong>text</strong>link</p>"); assert.equal(safe.text, "Safe textlink"); assert.doesNotMatch(safe.html, /script|onclick|onerror|javascript|<img|<a/i);
  const host = document.createElement("div"); document.body.append(host); const root = createRoot(host); let emitted = null;
  await React.act(async () => root.render(React.createElement(RichTextEditor, { defaultValue: dirty, label: "研究笔记", onChange: (value) => { emitted = value; } })));
  const editor = host.querySelector(".ax-rich-text__content"); assert.equal(editor.getAttribute("role"), "textbox"); assert.equal(editor.querySelector("script"), null); assert.equal(editor.querySelector("img"), null);
  editor.appendChild(document.createElement("script")).textContent = "bad()"; editor.appendChild(document.createElement("custom-element")).textContent = " 尾部";
  await React.act(async () => { editor.dispatchEvent(new window.Event("input", { bubbles: true })); });
  assert.equal(emitted.html, "<p>Safe <strong>text</strong>link</p> 尾部"); assert.equal(emitted.text, "Safe textlink 尾部");
  await React.act(async () => root.unmount()); host.remove();
});
