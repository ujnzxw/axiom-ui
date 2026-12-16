/** @file advanced-forms.test.mjs @author zhaoxiaowei @date 2026/12/16 */
import assert from "node:assert/strict";
import test from "node:test";
import { JSDOM } from "jsdom";

const dom = new JSDOM("<!doctype html><div id='app'></div>");
globalThis.window = dom.window; globalThis.document = dom.window.document; globalThis.HTMLElement = dom.window.HTMLElement;
globalThis.SVGElement = dom.window.SVGElement; globalThis.Element = dom.window.Element; globalThis.Node = dom.window.Node;
globalThis.Event = dom.window.Event; globalThis.KeyboardEvent = dom.window.KeyboardEvent; globalThis.MouseEvent = dom.window.MouseEvent;
Object.defineProperty(globalThis, "navigator", { configurable: true, value: dom.window.navigator });

const { createApp, h, nextTick } = await import("vue");
const {
  AxiomCascader, AxiomCheckboxGroup, AxiomClearableSelect, AxiomDatePicker, AxiomDateTimePicker,
  AxiomFileDropzone, AxiomMultiSelect, AxiomNumberInput, AxiomNumberStepper, AxiomRadioGroup,
  AxiomSearchableSelect, AxiomSwitchGroup, AxiomTimePicker, AxiomUpload, AxiomUploadProgress, AxiomUploadQueue,
} = await import("../dist/index.js");

async function mount(render) {
  const host = document.createElement("div"); document.body.append(host); const app = createApp({ render }); app.mount(host); await nextTick();
  return { host, async unmount() { app.unmount(); host.remove(); await nextTick(); } };
}

function setInputValue(input, value) {
  Object.getOwnPropertyDescriptor(dom.window.HTMLInputElement.prototype, "value").set.call(input, value);
  input.dispatchEvent(new Event("input", { bubbles: true }));
}

function setSelectValue(select, value) {
  Object.getOwnPropertyDescriptor(dom.window.HTMLSelectElement.prototype, "value").set.call(select, value);
  select.dispatchEvent(new Event("change", { bubbles: true }));
}

function fileList(files) { return { length: files.length, item: (index) => files[index] ?? null, ...Object.fromEntries(files.map((file, index) => [index, file])) }; }

test("Vue NumberInput and NumberStepper keep precision, nullable input and keyboard bounds", async () => {
  const changes = []; let keydowns = 0;
  const view = await mount(() => h(AxiomNumberStepper, { label: "数量", defaultValue: 2, min: 0, max: 3, step: 0.5, precision: 1, "onUpdate:modelValue": (value) => changes.push(value), onKeydown: () => { keydowns += 1; } }));
  const input = view.host.querySelector('input[type="number"]'); const plus = view.host.querySelector('button[aria-label="增加数量"]');
  assert.equal(input.value, "2");
  plus.click(); await nextTick(); assert.equal(input.value, "2.5"); assert.equal(changes.at(-1), 2.5);
  plus.click(); await nextTick(); assert.equal(input.value, "3"); assert.equal(plus.disabled, true);
  input.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowDown", bubbles: true })); await nextTick();
  assert.equal(input.value, "2.5"); assert.equal(keydowns, 1);
  setInputValue(input, "9"); await nextTick(); assert.equal(input.value, "9"); assert.equal(changes.at(-1), 9);
  input.dispatchEvent(new dom.window.FocusEvent("blur", { bubbles: false })); await nextTick();
  assert.equal(input.value, "3"); assert.equal(changes.at(-1), 3);
  setInputValue(input, ""); await nextTick(); assert.equal(input.value, ""); assert.equal(changes.at(-1), null);
  await view.unmount();

  const plain = await mount(() => h(AxiomNumberInput, { label: "普通数值", defaultValue: 4 }));
  assert.equal(plain.host.querySelectorAll(".ax-number-input button").length, 0); assert.equal(plain.host.querySelector("input").value, "4");
  await plain.unmount();

  const locked = await mount(() => h(AxiomNumberStepper, { label: "锁定数量", defaultValue: 2, readonly: true }));
  const lockedInput = locked.host.querySelector("input"); const lockedPlus = locked.host.querySelector('button[aria-label="增加锁定数量"]');
  assert.equal(lockedInput.readOnly, true); assert.equal(lockedPlus.disabled, true);
  lockedInput.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowUp", bubbles: true })); await nextTick();
  assert.equal(lockedInput.value, "2"); await locked.unmount();
});

test("Vue temporal pickers preserve native types, emitted values and explicit clearing", async () => {
  const changes = [];
  const view = await mount(() => h("div", null, [
    h(AxiomDatePicker, { label: "日期", defaultValue: "2026-12-16", "onUpdate:modelValue": (value) => changes.push(value) }),
    h(AxiomTimePicker, { label: "时间", defaultValue: "09:30" }),
    h(AxiomDateTimePicker, { label: "日期时间", defaultValue: "2026-12-16T09:30" }),
    h(AxiomDatePicker, { label: "只读日期", defaultValue: "2026-12-16", readonly: true }),
  ]));
  const [date, time, datetime, locked] = view.host.querySelectorAll("input");
  assert.equal(date.type, "date"); assert.equal(time.type, "time"); assert.equal(datetime.type, "datetime-local");
  assert.equal(locked.readOnly, true); assert.equal(view.host.querySelector('button[aria-label="清空只读日期"]'), null);
  setInputValue(date, "2026-12-17"); await nextTick(); assert.deepEqual(changes, ["2026-12-17"]);
  view.host.querySelector('button[aria-label="清空日期"]').click(); await nextTick();
  assert.equal(date.value, ""); assert.deepEqual(changes, ["2026-12-17", ""]); assert.equal(view.host.querySelector('button[aria-label="清空日期"]'), null);
  await view.unmount();
});

test("Vue SearchableSelect filters and clears while ClearableSelect keeps class ownership", async () => {
  const searched = [];
  const searchView = await mount(() => h(AxiomSearchableSelect, {
    label: "搜索选项", defaultValue: "beta", clearable: true, "onUpdate:modelValue": (value) => searched.push(value),
    options: [{ value: "alpha", label: "Alpha" }, { value: "beta", label: "Beta" }, { value: "gamma", label: "Gamma" }],
  }));
  const input = searchView.host.querySelector('[role="combobox"]'); assert.equal(input.value, "Beta");
  input.focus(); setInputValue(input, "Ga"); await nextTick(); assert.equal(searchView.host.querySelectorAll('[role="option"]').length, 1);
  input.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true })); await nextTick();
  assert.equal(input.value, "Gamma"); assert.deepEqual(searched, ["gamma"]);
  searchView.host.querySelector('button[aria-label="清空搜索选项"]').click(); await nextTick();
  assert.equal(input.value, ""); assert.deepEqual(searched, ["gamma", ""]);
  await searchView.unmount();

  const selected = [];
  const selectView = await mount(() => h(AxiomClearableSelect, {
    label: "环境", defaultValue: "beta", error: "请选择环境", placeholder: "未选择", class: "host-clearable",
    "onUpdate:modelValue": (value) => selected.push(value), options: [{ value: "alpha", label: "开发" }, { value: "beta", label: "预发" }],
  }));
  const select = selectView.host.querySelector("select");
  assert.equal(select.getAttribute("aria-invalid"), "true"); assert.equal(selectView.host.querySelector('[role="alert"]').textContent, "请选择环境");
  assert.equal(selectView.host.querySelector(".ax-clearable-select").classList.contains("host-clearable"), true); assert.equal(select.classList.contains("host-clearable"), false);
  setSelectValue(select, "alpha"); await nextTick(); assert.deepEqual(selected, ["alpha"]);
  selectView.host.querySelector('button[aria-label="清空环境"]').click(); await nextTick();
  assert.equal(select.value, ""); assert.deepEqual(selected, ["alpha", ""]);
  await selectView.unmount();
});

test("Vue MultiSelect uses native checkboxes, opens by keyboard and restores trigger focus", async () => {
  const changes = [];
  const options = [{ value: "a", label: "选项 A" }, { value: "b", label: "选项 B" }, { value: "c", label: "选项 C", disabled: true }];
  const view = await mount(() => h(AxiomMultiSelect, { label: "标签", defaultValue: ["b"], options, hint: "可多选", error: "至少选择一项", "onUpdate:modelValue": (value) => changes.push(value) }));
  const trigger = view.host.querySelector(".ax-multi-select__trigger");
  assert.equal(view.host.querySelector(".ax-label").getAttribute("for"), trigger.id); assert.equal(trigger.getAttribute("aria-expanded"), "false");
  assert.equal(trigger.getAttribute("aria-invalid"), "true"); assert.equal(view.host.querySelector('[role="alert"]').textContent, "至少选择一项");
  trigger.focus(); trigger.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowDown", bubbles: true })); await nextTick(); await nextTick();
  assert.equal(trigger.getAttribute("aria-expanded"), "true");
  const checkboxes = [...view.host.querySelectorAll('.ax-multi-select__option input[type="checkbox"]')];
  assert.equal(document.activeElement, checkboxes[0]); assert.equal(checkboxes[2].disabled, true);
  checkboxes[0].click(); await nextTick(); assert.deepEqual(changes.at(-1), ["a", "b"]);
  view.host.querySelector('button[aria-label="移除 选项 B"]').click(); await nextTick(); assert.deepEqual(changes.at(-1), ["a"]);
  view.host.querySelector('button[aria-label="清空标签"]').click(); await nextTick(); assert.deepEqual(changes.at(-1), []);
  const popup = view.host.querySelector(".ax-multi-select__list"); popup.querySelector("input").dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true })); await nextTick();
  assert.equal(view.host.querySelector(".ax-multi-select__list"), null); assert.equal(document.activeElement, trigger);
  trigger.click(); await nextTick(); document.body.dispatchEvent(new dom.window.MouseEvent("mousedown", { bubbles: true })); await nextTick();
  assert.equal(view.host.querySelector(".ax-multi-select__list"), null);
  await view.unmount();
});

test("Vue Cascader derives columns from the model path and invalidates stale descendants", async () => {
  const changes = [];
  const options = [{ value: "zj", label: "浙江", children: [{ value: "hz", label: "杭州", children: [{ value: "xh", label: "西湖" }] }] }, { value: "js", label: "江苏" }];
  const view = await mount(() => h(AxiomCascader, { label: "地区", options, error: "请选择地区", onChange: (value, path) => changes.push({ value, path: path.map((item) => item.label) }) }));
  assert.equal(view.host.querySelector("fieldset legend").textContent, "地区"); assert.equal(view.host.querySelectorAll("select").length, 1);
  assert.equal(view.host.querySelector("select").getAttribute("aria-invalid"), "true");
  setSelectValue(view.host.querySelectorAll("select")[0], "zj"); await nextTick();
  assert.deepEqual(changes.at(-1), { value: ["zj"], path: ["浙江"] }); assert.equal(view.host.querySelectorAll("select").length, 2);
  setSelectValue(view.host.querySelectorAll("select")[1], "hz"); await nextTick();
  assert.deepEqual(changes.at(-1), { value: ["zj", "hz"], path: ["浙江", "杭州"] }); assert.equal(view.host.querySelectorAll("select").length, 3);
  setSelectValue(view.host.querySelectorAll("select")[0], "js"); await nextTick();
  assert.deepEqual(changes.at(-1), { value: ["js"], path: ["江苏"] }); assert.equal(view.host.querySelectorAll("select").length, 1);
  view.host.querySelector('button[aria-label="清空地区"]').click(); await nextTick();
  assert.deepEqual(changes.at(-1), { value: [], path: [] });
  await view.unmount();
});

test("Vue checkbox, radio and switch groups emit canonical values and maintain native semantics", async () => {
  const boxes = [];
  const checkboxView = await mount(() => h(AxiomCheckboxGroup, { legend: "权限", options: [{ value: "a", label: "读取" }, { value: "b", label: "编辑" }, { value: "c", label: "删除" }], defaultValue: ["b"], hint: "可多选", error: "至少一项", "onUpdate:modelValue": (value) => boxes.push(value) }));
  assert.equal(checkboxView.host.querySelector("legend").textContent, "权限"); assert.equal(checkboxView.host.querySelector('[role="alert"]').textContent, "至少一项");
  const boxesInputs = () => [...checkboxView.host.querySelectorAll('input[type="checkbox"]')];
  assert.equal(boxesInputs()[1].checked, true);
  boxesInputs()[0].click(); await nextTick(); assert.deepEqual(boxes.at(-1), ["a", "b"]); assert.equal(boxesInputs()[0].checked, true);
  boxesInputs()[1].click(); await nextTick(); assert.deepEqual(boxes.at(-1), ["a"]);
  await checkboxView.unmount();

  const radios = [];
  const radioView = await mount(() => h(AxiomRadioGroup, { legend: "方案", name: "plan", options: [{ value: "a", label: "方案 A" }, { value: "b", label: "方案 B" }], defaultValue: "b", "onUpdate:modelValue": (value) => radios.push(value) }));
  const radioInputs = [...radioView.host.querySelectorAll('input[type="radio"]')];
  assert.equal(radioInputs[0].name, "plan"); assert.equal(radioInputs[1].checked, true);
  radioInputs[0].click(); await nextTick();
  assert.deepEqual(radios, ["a"]); assert.equal(radioInputs[0].checked, true); assert.equal(radioInputs[1].checked, false);
  await radioView.unmount();

  const switches = [];
  const switchView = await mount(() => h(AxiomSwitchGroup, { legend: "通知", options: [{ value: "mail", label: "邮件" }, { value: "push", label: "推送" }], defaultValue: ["mail"], "onUpdate:modelValue": (value) => switches.push(value) }));
  const switchInputs = () => [...switchView.host.querySelectorAll('input[role="switch"]')];
  switchInputs()[1].click(); await nextTick(); assert.deepEqual(switches.at(-1), ["mail", "push"]);
  switchInputs()[0].click(); await nextTick(); assert.deepEqual(switches.at(-1), ["push"]);
  await switchView.unmount();
});

test("Vue FileDropzone emits file arrays on selection and drop", async () => {
  const received = [];
  const view = await mount(() => h(AxiomFileDropzone, { label: "上传附件", description: "选择或拖放", onFiles: (files) => received.push(files.map((file) => file.name)) }));
  const input = view.host.querySelector('input[type="file"]');
  const selected = [new dom.window.File(["a"], "a.txt"), new dom.window.File(["b"], "b.txt")];
  Object.defineProperty(input, "files", { configurable: true, value: fileList(selected) }); input.dispatchEvent(new Event("change", { bubbles: true })); await nextTick();
  assert.deepEqual(received.at(-1), ["a.txt", "b.txt"]);
  const label = view.host.querySelector("label"); label.dispatchEvent(new Event("dragenter", { bubbles: true, cancelable: true })); await nextTick();
  assert.equal(label.getAttribute("data-dragging"), "true");
  const dropped = [new dom.window.File(["c"], "c.txt")]; const drop = new Event("drop", { bubbles: true, cancelable: true });
  Object.defineProperty(drop, "dataTransfer", { value: { files: fileList(dropped) } }); label.dispatchEvent(drop); await nextTick();
  assert.deepEqual(received.at(-1), ["c.txt"]); assert.equal(label.hasAttribute("data-dragging"), false);
  await view.unmount();
});

test("Vue upload progress and queue render controlled states and emit intent events", async () => {
  const progressView = await mount(() => h("div", null, [
    h(AxiomUploadProgress, { status: "uploading", label: "未知进度" }),
    h(AxiomUploadProgress, { status: "uploading", value: 42, label: "确定进度" }),
    h(AxiomUploadProgress, { status: "error", value: 70, label: "失败进度" }),
    h(AxiomUploadProgress, { status: "success", value: 30, label: "成功进度" }),
  ]));
  const bars = [...progressView.host.querySelectorAll('[role="progressbar"]')];
  assert.equal(bars[0].hasAttribute("aria-valuenow"), false);
  assert.equal(bars[1].getAttribute("aria-valuenow"), "42"); assert.equal(bars[1].parentElement.querySelector(".ax-upload-progress__value").textContent, "42%");
  assert.equal(bars[2].getAttribute("aria-valuenow"), "70"); assert.equal(bars[2].parentElement.querySelector('[role="status"]').textContent, "上传失败");
  assert.equal(bars[3].getAttribute("aria-valuenow"), "100"); assert.equal(bars[3].parentElement.querySelector(".ax-upload-progress__value").textContent, "100%");
  await progressView.unmount();

  const empty = await mount(() => h(AxiomUploadQueue, { items: [] }));
  assert.equal(empty.host.querySelector('[role="status"]').textContent, "暂无上传任务");
  await empty.unmount();
  const inert = await mount(() => h(AxiomUploadQueue, { items: [{ id: "q", name: "等待文件", status: "uploading", progress: 10 }, { id: "e", name: "失败文件", status: "error", progress: 20 }] }));
  assert.equal(inert.host.querySelectorAll("button").length, 0);
  await inert.unmount();

  const calls = []; const items = [
    { id: "1", name: "等待文件", status: "queued" },
    { id: "2", name: "失败文件", status: "error", progress: 30, error: "网络中断" },
    { id: "3", name: "完成文件", status: "success", size: 2048 },
  ];
  const queueView = await mount(() => h(AxiomUploadQueue, { items, onCancel: (id) => calls.push(["cancel", id]), onRetry: (id) => calls.push(["retry", id]), onRemove: (id) => calls.push(["remove", id]) }));
  const rows = [...queueView.host.querySelectorAll(".ax-upload-queue__item")];
  assert.equal(rows[1].querySelector('[role="alert"]').textContent, "网络中断"); assert.match(rows[2].textContent, /2\.0 KB/);
  rows[0].querySelectorAll("button")[0].click(); rows[1].querySelectorAll("button")[0].click(); rows[2].querySelectorAll("button")[0].click(); await nextTick();
  assert.deepEqual(calls, [["cancel", "1"], ["retry", "2"], ["remove", "3"]]);
  await queueView.unmount();
});

test("Vue Upload composes dropzone and queue without initiating transport", async () => {
  const originalFetch = globalThis.fetch; let networkCalls = 0; globalThis.fetch = async () => { networkCalls += 1; return {}; };
  const files = [];
  const view = await mount(() => h(AxiomUpload, { label: "上传文件", items: [{ id: "one", name: "已选文件", status: "queued", progress: 0 }], onFiles: (selected) => files.push(selected.map((file) => file.name)), onCancel: () => {} }));
  const input = view.host.querySelector('input[type="file"]');
  Object.defineProperty(input, "files", { configurable: true, value: fileList([new dom.window.File(["x"], "x.txt")]) });
  input.dispatchEvent(new Event("change", { bubbles: true })); await nextTick(); await nextTick();
  assert.deepEqual(files, [["x.txt"]]); assert.equal(networkCalls, 0); assert.equal(view.host.querySelector(".ax-upload-queue__item").textContent.includes("已选文件"), true);
  await view.unmount(); if (originalFetch) globalThis.fetch = originalFetch; else delete globalThis.fetch;
});
