/** @file interactions.test.mjs @author zhaoxiaowei @date 2026/12/16 */
import assert from "node:assert/strict";
import test from "node:test";
import { JSDOM } from "jsdom";
const dom = new JSDOM("<!doctype html><div id='app'></div>");
globalThis.window = dom.window; globalThis.document = dom.window.document; globalThis.HTMLElement = dom.window.HTMLElement;
globalThis.SVGElement = dom.window.SVGElement; globalThis.Element = dom.window.Element;
globalThis.Node = dom.window.Node; globalThis.Event = dom.window.Event; globalThis.KeyboardEvent = dom.window.KeyboardEvent;
Object.defineProperty(globalThis, "navigator", { configurable: true, value: dom.window.navigator });
const { createApp, h, nextTick, ref } = await import("vue");
const { renderToString } = await import("vue/server-renderer");
const { AxiomButton, AxiomCodeBlock, AxiomCombobox, AxiomCommandPalette, AxiomComposer, AxiomContextMenu, AxiomDateRangePicker, AxiomDrawer, AxiomFileUpload, AxiomHoverCard, AxiomInput, AxiomMenu, AxiomPopover, AxiomRichTextEditor, AxiomTabs, AxiomTooltip, AxiomTreeSelect, AxiomVirtualDataGrid, sanitizeRichText } = await import("../dist/index.js");

async function mount(render) {
  const host = document.createElement("div"); document.body.append(host); const app = createApp({ render }); app.mount(host); await nextTick();
  return { host, async unmount() { app.unmount(); host.remove(); await nextTick(); } };
}

test("Vue Input emits every committed native input value", async () => {
  const values = []; const instance = await mount(() => h(AxiomInput, { modelValue: "", "onUpdate:modelValue": (value) => values.push(value) }));
  const input = instance.host.querySelector("input"); input.value = "新的标题"; input.dispatchEvent(new Event("input", { bubbles: true }));
  assert.deepEqual(values, ["新的标题"]); await instance.unmount();
});

test("Vue Tabs skips disabled entries, updates selection and restores focus", async () => {
  const model = ref("one");
  const instance = await mount(() => h(AxiomTabs, { modelValue: model.value, "onUpdate:modelValue": (value) => { model.value = value; }, items: [{ id: "one", label: "第一" }, { id: "skip", label: "禁用", disabled: true }, { id: "two", label: "第二" }] }));
  const tabs = [...instance.host.querySelectorAll('[role="tab"]')]; tabs[0].focus();
  tabs[0].dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true })); await nextTick();
  assert.equal(model.value, "two"); assert.equal(instance.host.querySelector('[aria-selected="true"]')?.textContent, "第二"); assert.equal(document.activeElement?.textContent, "第二");
  tabs[2].dispatchEvent(new KeyboardEvent("keydown", { key: "Home", bubbles: true })); await nextTick();
  assert.equal(model.value, "one"); await instance.unmount();
});

test("Vue Combobox filters options and selects with Enter", async () => {
  const model = ref("");
  const instance = await mount(() => h(AxiomCombobox, { label: "选择服务", modelValue: model.value, "onUpdate:modelValue": (value) => { model.value = value; }, options: [{ value: "alpha", label: "Alpha" }, { value: "gamma", label: "Gamma" }] }));
  const input = instance.host.querySelector('[role="combobox"]');
  input.focus(); await nextTick(); assert.equal(input.getAttribute("aria-expanded"), "true");
  input.value = "Ga"; input.dispatchEvent(new Event("input", { bubbles: true })); await nextTick();
  assert.equal(instance.host.querySelectorAll('[role="option"]').length, 1);
  assert.match(input.getAttribute("aria-activedescendant") ?? "", /-option-1$/);
  input.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true })); await nextTick();
  assert.equal(model.value, "gamma"); assert.equal(input.value, "Gamma"); assert.equal(instance.host.querySelector('[role="listbox"]'), null);
  input.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowDown", bubbles: true })); await nextTick();
  assert.equal(instance.host.querySelector('[role="option"][aria-selected="true"]')?.textContent, "Gamma");
  input.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true })); await nextTick(); assert.equal(instance.host.querySelector('[role="listbox"]'), null);
  await instance.unmount();
});

test("Vue Tooltip associates its description and Button supports unstyled parity", async () => {
  const html = await renderToString(createApp({ render: () => h(AxiomTooltip, { label: "说明" }, { default: () => h(AxiomButton, { unstyled: true, class: "host-button" }, () => "按钮") }) }));
  assert.match(html, /class="host-button"/); assert.doesNotMatch(html, /ax-button/);
  assert.match(html, /aria-describedby="(ax-tooltip-v-[^"]+)"/); assert.match(html, /role="tooltip"/);
});

test("Vue FileUpload emits dropped files and clears drag state", async () => {
  let received; const instance = await mount(() => h(AxiomFileUpload, { title: "上传材料", onFiles: (files) => { received = files; } }));
  const label = instance.host.querySelector("label"); const files = { length: 1, 0: new dom.window.File(["x"], "note.txt") };
  label.dispatchEvent(new dom.window.Event("dragenter", { bubbles: true, cancelable: true })); await nextTick(); assert.equal(label.classList.contains("ax-file-upload--dragging"), true);
  const drop = new dom.window.Event("drop", { bubbles: true, cancelable: true }); Object.defineProperty(drop, "dataTransfer", { value: { files } });
  label.dispatchEvent(drop); await nextTick(); assert.equal(received, files); assert.equal(label.classList.contains("ax-file-upload--dragging"), false); await instance.unmount();
});

test("Vue CodeBlock copies exact source and announces completion", async () => {
  let copied = ""; Object.defineProperty(dom.window.navigator, "clipboard", { configurable: true, value: { writeText: async (value) => { copied = value; } } });
  const instance = await mount(() => h(AxiomCodeBlock, { code: "const answer = 42;", copyable: true }));
  instance.host.querySelector(".ax-code-copy").click(); await Promise.resolve(); await nextTick();
  assert.equal(copied, "const answer = 42;"); assert.equal(instance.host.querySelector(".ax-code-copy")?.textContent, "已复制"); assert.match(instance.host.querySelector('[role="status"]')?.textContent ?? "", /已复制/); await instance.unmount();
});

test("Vue Composer blocks IME confirmation and emits committed text", async () => {
  const model = ref("你好"); const submitted = [];
  const instance = await mount(() => h(AxiomComposer, { modelValue: model.value, "onUpdate:modelValue": (value) => { model.value = value; }, onSubmit: (value) => submitted.push(value) }));
  const textarea = instance.host.querySelector("textarea");
  textarea.dispatchEvent(new window.CompositionEvent("compositionstart", { bubbles: true }));
  textarea.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true })); assert.deepEqual(submitted, []);
  textarea.dispatchEvent(new window.CompositionEvent("compositionend", { bubbles: true }));
  textarea.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true })); assert.deepEqual(submitted, ["你好"]);
  await instance.unmount();
});

test("Vue Drawer closes on Escape and restores focus to its trigger", async () => {
  const open = ref(false); const trigger = document.createElement("button"); document.body.append(trigger); trigger.focus();
  const instance = await mount(() => h("div", [trigger, h(AxiomDrawer, { open: open.value, title: "检查详情", onClose: () => { open.value = false; } }, () => h("button", { type: "button" }, "内容操作"))]));
  open.value = true; await nextTick(); await nextTick();
  assert.equal(instance.host.querySelector('[role="dialog"]')?.getAttribute("aria-modal"), "true");
  assert.equal(document.activeElement, instance.host.querySelector("[role='dialog']"));
  document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true })); await nextTick();
  assert.equal(open.value, false); assert.equal(document.activeElement, trigger);
  await instance.unmount(); trigger.remove();
});

test("Vue Menu moves focus across enabled items only", async () => {
  const selected = []; const instance = await mount(() => h(AxiomMenu, { items: [{ id: "open", label: "打开" }, { id: "skip", label: "不可用", disabled: true }, { id: "more", label: "更多" }], onSelect: (id) => selected.push(id) }));
  const items = [...instance.host.querySelectorAll('[role="menuitem"]:not([disabled])')]; items[0].focus();
  items[0].dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowDown", bubbles: true }));
  assert.equal(document.activeElement?.textContent, "更多");
  items[1].click(); assert.deepEqual(selected, ["more"]); await instance.unmount();
});

test("Vue Popover toggles, dismisses outside and restores focus on Escape", async () => {
  const instance = await mount(() => h(AxiomPopover, { label: "说明" }, { trigger: () => h(AxiomButton, null, () => "打开"), default: () => h("p", null, "浮层内容") }));
  const trigger = instance.host.querySelector("button");
  await nextTick(); await new Promise((resolve) => setTimeout(resolve, 2)); trigger.dispatchEvent(new dom.window.MouseEvent("click", { bubbles: true })); await nextTick(); assert.equal(instance.host.querySelector('[role="dialog"]')?.textContent, "浮层内容");
  document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true })); await nextTick();
  assert.equal(instance.host.querySelector('[role="dialog"]'), null); assert.equal(document.activeElement, trigger);
  trigger.click(); await nextTick(); document.body.dispatchEvent(new dom.window.MouseEvent("mousedown", { bubbles: true })); await nextTick();
  assert.equal(instance.host.querySelector('[role="dialog"]'), null); await instance.unmount();
});

test("Vue HoverCard delays hover, links its trigger and closes with Escape", async () => {
  const instance = await mount(() => h(AxiomHoverCard, { showDelay: 5, closeDelay: 5 }, { trigger: () => h(AxiomButton, null, () => "版本"), default: () => h("span", null, "版本详情") }));
  const trigger = instance.host.querySelector("button"); const anchor = instance.host.querySelector(".ax-hover-card__anchor");
  assert.equal(trigger.hasAttribute("aria-describedby"), false);
  anchor.dispatchEvent(new dom.window.MouseEvent("mouseenter")); await new Promise((resolve) => setTimeout(resolve, 12)); await nextTick();
  const card = instance.host.querySelector('[role="tooltip"]'); assert.equal(card?.textContent, "版本详情"); assert.equal(trigger.getAttribute("aria-describedby"), card.id);
  trigger.focus(); document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true })); await nextTick();
  assert.equal(instance.host.querySelector('[role="tooltip"]'), null); assert.equal(document.activeElement, trigger); await instance.unmount();
});

test("Vue ContextMenu opens at cursor, roves enabled items and restores focus", async () => {
  let chosen = ""; const items = [{ id: "copy", label: "复制", onSelect: () => { chosen = "copy"; } }, { id: "skip", label: "不可用", disabled: true }, { id: "delete", label: "删除", danger: true, onSelect: () => { chosen = "delete"; } }];
  const instance = await mount(() => h(AxiomContextMenu, { items, label: "项目操作" }, { default: () => h("button", { type: "button" }, "目标") }));
  const target = instance.host.querySelector("button"); target.focus();
  target.dispatchEvent(new dom.window.MouseEvent("contextmenu", { bubbles: true, cancelable: true, clientX: 40, clientY: 60 })); await nextTick(); await nextTick();
  const options = [...instance.host.querySelectorAll('[role="menuitem"]')];
  assert.equal(instance.host.querySelector('[role="menu"]')?.getAttribute("aria-label"), "项目操作"); assert.equal(options.length, 3); assert.equal(document.activeElement, options[0]);
  options[0].dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowDown", bubbles: true })); assert.equal(document.activeElement, options[2]);
  options[2].dispatchEvent(new KeyboardEvent("keydown", { key: "Home", bubbles: true })); assert.equal(document.activeElement, options[0]);
  options[0].click(); await nextTick(); assert.equal(chosen, "copy"); assert.equal(instance.host.querySelector('[role="menu"]'), null); assert.equal(document.activeElement, target); await instance.unmount();
});

test("Vue CommandPalette filters groups, skips disabled commands and executes with Enter", async () => {
  const proto = dom.window.HTMLDialogElement?.prototype; const shown = proto?.showModal; const closed = proto?.close;
  if (proto) { proto.showModal = function () { this.setAttribute("open", ""); }; proto.close = function () { this.removeAttribute("open"); }; }
  let selected = ""; let calls = 0; const commands = [{ id: "new", label: "新建项目", group: "项目", onSelect: () => { selected = "new"; } }, { id: "skip", label: "归档全部", group: "项目", disabled: true }, { id: "copy", label: "复制链接", group: "视图", keywords: ["share"], onSelect: () => { selected = "copy"; } }];
  const instance = await mount(() => h(AxiomCommandPalette, { open: true, commands, onClose: () => { calls += 1; } }));
  await nextTick(); const input = instance.host.querySelector('[role="combobox"]'); const options = [...instance.host.querySelectorAll('[role="option"]')];
  assert.equal(options.length, 3); assert.equal(instance.host.querySelectorAll('[role="group"]').length, 2);
  input.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowDown", bubbles: true })); await nextTick(); assert.equal(input.getAttribute("aria-activedescendant")?.endsWith("-2"), true);
  input.value = "share"; input.dispatchEvent(new Event("input", { bubbles: true })); await nextTick(); assert.equal(instance.host.querySelectorAll('[role="option"]').length, 1);
  input.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true })); await nextTick(); assert.equal(selected, "copy"); assert.equal(calls, 1);
  if (proto) { if (shown) proto.showModal = shown; else delete proto.showModal; if (closed) proto.close = closed; }
  await instance.unmount();
});

test("Vue DateRangePicker selects a range, disables dates and restores focus", async () => {
  const changes = []; const instance = await mount(() => h(AxiomDateRangePicker, { defaultValue: { start: "2026-12-10", end: "" }, disabledDates: ["2026-12-12"], onChange: (value) => changes.push(value) }));
  const trigger = instance.host.querySelector(".ax-date-picker__trigger"); trigger.click(); await nextTick();
  assert.equal(instance.host.querySelector('[role="dialog"]')?.getAttribute("aria-label"), "选择日期范围"); assert.equal(instance.host.querySelector('[aria-label="2026-12-12"]').disabled, true);
  instance.host.querySelector('[aria-label="2026-12-15"]').click(); await nextTick();
  assert.deepEqual(changes.at(-1), { start: "2026-12-10", end: "2026-12-15" }); assert.equal(instance.host.querySelector('[role="dialog"]'), null);
  trigger.click(); await nextTick(); instance.host.querySelector('[role="dialog"]').dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true })); await nextTick();
  assert.equal(instance.host.querySelector('[role="dialog"]'), null); assert.equal(document.activeElement, trigger); await instance.unmount();
});

test("Vue TreeSelect filters nodes, expands hierarchy and emits the selected node", async () => {
  let selected = null; const nodes = [{ id: "root", label: "研究", children: [{ id: "notes", label: "阅读笔记" }, { id: "draft", label: "待验证假设" }] }, { id: "off", label: "归档", disabled: true }];
  const instance = await mount(() => h(AxiomTreeSelect, { nodes, defaultExpanded: ["root"], onChange: (value) => { selected = value; } }));
  instance.host.querySelector(".ax-tree-select__trigger").click(); await nextTick(); await nextTick();
  assert.equal(instance.host.querySelectorAll('[role="treeitem"]').length, 4);
  const input = instance.host.querySelector('input[type="search"]'); input.value = "假设"; input.dispatchEvent(new Event("input", { bubbles: true })); await nextTick();
  assert.equal(instance.host.querySelectorAll('[role="treeitem"]').length, 2);
  instance.host.querySelector('[data-node-id="draft"]').click(); await nextTick(); await new Promise((resolve) => setTimeout(resolve, 5));
  assert.equal(selected, "draft"); assert.equal(instance.host.querySelector(".ax-tree-select__panel"), null); assert.equal(document.activeElement, instance.host.querySelector(".ax-tree-select__trigger")); await instance.unmount();
});

test("Vue VirtualDataGrid renders a bounded window, scrolls and selects rows", async () => {
  let selected = ""; const rows = Array.from({ length: 1000 }, (_, index) => ({ id: "R" + index, name: "资料 " + index }));
  const instance = await mount(() => h(AxiomVirtualDataGrid, { rows, columns: [{ key: "id", header: "编号", width: 80 }, { key: "name", header: "名称" }], rowHeight: 20, height: 100, overscan: 1, rowKey: (row) => row.id, onSelect: (key) => { selected = key; } }));
  assert.equal(instance.host.querySelector('[role="grid"]').getAttribute("aria-rowcount"), "1001"); assert.equal(instance.host.querySelectorAll("[data-row]").length, 7);
  const viewport = instance.host.querySelector(".ax-virtual-grid__viewport"); viewport.scrollTop = 2000; viewport.dispatchEvent(new Event("scroll", { bubbles: true })); await nextTick();
  const indexes = [...instance.host.querySelectorAll("[data-row]")].map((node) => Number(node.getAttribute("data-row"))); assert.equal(indexes[0], 99); assert.equal(indexes.at(-1), 105);
  const row = instance.host.querySelector('[data-row="99"]'); row.click(); await nextTick(); assert.equal(selected, "R99");
  row.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowDown", bubbles: true })); await nextTick(); assert.equal(selected, "R100"); await instance.unmount();
});

test("Vue RichTextEditor sanitizes initial HTML and emitted updates", async () => {
  const dirty = '<p onclick="steal()">Safe <strong>text</strong><script>alert(1)</script><img src=x onerror="steal()"><a href="javascript:steal()">link</a></p>';
  assert.deepEqual(sanitizeRichText(dirty), { html: "<p>Safe <strong>text</strong>link</p>", text: "Safe textlink" });
  let emitted = null; const instance = await mount(() => h(AxiomRichTextEditor, { defaultValue: dirty, label: "研究笔记", onChange: (value) => { emitted = value; } }));
  const editor = instance.host.querySelector(".ax-rich-text__content"); assert.equal(editor.getAttribute("role"), "textbox"); assert.equal(editor.querySelector("script"), null); assert.equal(editor.querySelector("img"), null);
  editor.appendChild(document.createElement("script")).textContent = "bad()"; editor.appendChild(document.createElement("custom-element")).textContent = " 尾部"; editor.dispatchEvent(new Event("input", { bubbles: true })); await nextTick();
  assert.equal(emitted.html, "<p>Safe <strong>text</strong>link</p> 尾部"); assert.equal(emitted.text, "Safe textlink 尾部"); await instance.unmount();
});
