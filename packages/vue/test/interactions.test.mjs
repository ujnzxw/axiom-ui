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
const { AxiomButton, AxiomCodeBlock, AxiomCombobox, AxiomComposer, AxiomDrawer, AxiomFileUpload, AxiomInput, AxiomMenu, AxiomTabs, AxiomTooltip } = await import("../dist/index.js");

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
