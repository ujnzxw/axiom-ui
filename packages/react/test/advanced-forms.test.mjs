/** @file advanced-forms.test.mjs @author zhaoxiaowei @date 2026/12/16 */
import assert from "node:assert/strict";
import test from "node:test";
import { JSDOM } from "jsdom";

const dom = new JSDOM("<!doctype html><div id='root'></div>");
globalThis.window = dom.window; globalThis.document = dom.window.document; globalThis.HTMLElement = dom.window.HTMLElement;
globalThis.KeyboardEvent = dom.window.KeyboardEvent; globalThis.MouseEvent = dom.window.MouseEvent; globalThis.IS_REACT_ACT_ENVIRONMENT = true;
Object.defineProperty(globalThis, "navigator", { configurable: true, value: dom.window.navigator });

const React = await import("react");
const { createRoot } = await import("react-dom/client");
const {
  Cascader, CheckboxGroup, ClearableSelect, DatePicker, DateTimePicker, FileDropzone, MultiSelect,
  NumberInput, NumberStepper, RadioGroup, SearchableSelect, SwitchGroup, TimePicker, Upload,
  UploadProgress, UploadQueue,
} = await import("../dist/index.js");
const h = React.createElement;

async function mount(element) {
  const host = document.createElement("div"); document.body.append(host); const root = createRoot(host);
  await React.act(async () => root.render(element));
  return { host, async unmount() { await React.act(async () => root.unmount()); host.remove(); } };
}

function setInputValue(input, value) {
  Object.getOwnPropertyDescriptor(dom.window.HTMLInputElement.prototype, "value").set.call(input, value);
  input.dispatchEvent(new dom.window.Event("input", { bubbles: true }));
}

function setSelectValue(select, value) {
  Object.getOwnPropertyDescriptor(dom.window.HTMLSelectElement.prototype, "value").set.call(select, value);
  select.dispatchEvent(new dom.window.Event("change", { bubbles: true }));
}

function fileList(files) { return { length: files.length, item: (index) => files[index] ?? null, ...Object.fromEntries(files.map((file, index) => [index, file])) }; }

test("React NumberInput and NumberStepper keep nullable values, precision and bounds", async () => {
  const changes = []; let keydowns = 0;
  const view = await mount(h(NumberStepper, { label: "数量", defaultValue: 2, min: 0, max: 3, step: 0.5, precision: 1, onChange: (value) => changes.push(value), onKeyDown: () => { keydowns += 1; } }));
  const input = view.host.querySelector('input[type="number"]');
  const plus = view.host.querySelector('button[aria-label="增加数量"]');
  assert.equal(input.value, "2");
  await React.act(async () => plus.click());
  assert.equal(input.value, "2.5"); assert.equal(changes.at(-1), 2.5);
  await React.act(async () => plus.click());
  assert.equal(input.value, "3"); assert.equal(plus.disabled, true);
  await React.act(async () => { input.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowDown", bubbles: true })); });
  assert.equal(input.value, "2.5"); assert.equal(keydowns, 1);
  await React.act(async () => setInputValue(input, "9"));
  assert.equal(input.value, "9"); assert.equal(changes.at(-1), 9);
  await React.act(async () => { input.dispatchEvent(new dom.window.FocusEvent("focusout", { bubbles: true })); });
  assert.equal(input.value, "3"); assert.equal(changes.at(-1), 3);
  await React.act(async () => setInputValue(input, ""));
  assert.equal(input.value, ""); assert.equal(changes.at(-1), null);
  await view.unmount();

  const plain = await mount(h(NumberInput, { label: "普通数值", defaultValue: 4 }));
  assert.equal(plain.host.querySelectorAll(".ax-number-input button").length, 0);
  assert.equal(plain.host.querySelector("input").value, "4");
  await plain.unmount();

  const locked = await mount(h(NumberStepper, { label: "锁定数量", defaultValue: 2, readOnly: true }));
  const lockedInput = locked.host.querySelector("input"); const lockedPlus = locked.host.querySelector('button[aria-label="增加锁定数量"]');
  assert.equal(lockedInput.readOnly, true); assert.equal(lockedPlus.disabled, true);
  await React.act(async () => { lockedInput.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowUp", bubbles: true })); });
  assert.equal(lockedInput.value, "2"); await locked.unmount();
});

test("React date and time inputs emit native values and clear explicitly", async () => {
  const changes = [];
  const view = await mount(h("div", null,
    h(DatePicker, { label: "日期", defaultValue: "2026-12-16", onChange: (value) => changes.push(value) }),
    h(TimePicker, { label: "时间", defaultValue: "09:30" }),
    h(DateTimePicker, { label: "日期时间", defaultValue: "2026-12-16T09:30" }),
    h(DatePicker, { label: "只读日期", defaultValue: "2026-12-16", readOnly: true }),
  ));
  const [date, time, datetime, locked] = view.host.querySelectorAll("input");
  assert.equal(date.type, "date"); assert.equal(time.type, "time"); assert.equal(datetime.type, "datetime-local");
  assert.equal(locked.readOnly, true); assert.equal(view.host.querySelector('button[aria-label="清空只读日期"]'), null);
  await React.act(async () => setInputValue(date, "2026-12-17"));
  assert.deepEqual(changes, ["2026-12-17"]);
  await React.act(async () => view.host.querySelector('button[aria-label="清空日期"]').click());
  assert.equal(date.value, ""); assert.deepEqual(changes, ["2026-12-17", ""]);
  assert.equal(view.host.querySelector('button[aria-label="清空日期"]'), null);
  await view.unmount();
});

test("React SearchableSelect filters, selects and clears while ClearableSelect resets to empty", async () => {
  const searched = [];
  const searchView = await mount(h(SearchableSelect, {
    label: "搜索选项", defaultValue: "beta", clearable: true, onChange: (value) => searched.push(value),
    options: [{ value: "alpha", label: "Alpha" }, { value: "beta", label: "Beta" }, { value: "gamma", label: "Gamma" }],
  }));
  const input = searchView.host.querySelector('[role="combobox"]');
  assert.equal(input.value, "Beta");
  await React.act(async () => { input.focus(); setInputValue(input, "Ga"); });
  assert.equal(searchView.host.querySelectorAll('[role="option"]').length, 1);
  await React.act(async () => { input.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true })); });
  assert.equal(input.value, "Gamma"); assert.deepEqual(searched, ["gamma"]);
  await React.act(async () => searchView.host.querySelector('button[aria-label="清空搜索选项"]').click());
  assert.equal(input.value, ""); assert.deepEqual(searched, ["gamma", ""]);
  await searchView.unmount();

  const selected = [];
  const selectView = await mount(h(ClearableSelect, {
    label: "环境", defaultValue: "beta", error: "请选择环境", placeholder: "未选择", onClick: () => {}, onChange: (value) => selected.push(value),
    options: [{ value: "alpha", label: "开发" }, { value: "beta", label: "预发" }],
  }));
  const select = selectView.host.querySelector("select");
  assert.equal(select.getAttribute("aria-invalid"), "true"); assert.equal(selectView.host.querySelector('[role="alert"]').textContent, "请选择环境");
  await React.act(async () => setSelectValue(select, "alpha"));
  assert.deepEqual(selected, ["alpha"]);
  await React.act(async () => selectView.host.querySelector('button[aria-label="清空环境"]').click());
  assert.equal(select.value, ""); assert.deepEqual(selected, ["alpha", ""]);
  await selectView.unmount();
});

test("React MultiSelect toggles native checkboxes, canonicalizes order and restores trigger focus", async () => {
  const changes = [];
  const options = [{ value: "a", label: "选项 A" }, { value: "b", label: "选项 B" }, { value: "c", label: "选项 C", disabled: true }];
  const view = await mount(h(MultiSelect, { label: "标签", defaultValue: ["b"], options, hint: "可多选", error: "至少选择一项", onChange: (value) => changes.push(value) }));
  const trigger = view.host.querySelector('[id$="-trigger"]');
  assert.equal(view.host.querySelector("label.ax-label").htmlFor, trigger.id); assert.equal(trigger.getAttribute("aria-expanded"), "false");
  assert.equal(trigger.getAttribute("aria-invalid"), "true"); assert.equal(view.host.querySelector('[role="alert"]').textContent, "至少选择一项");
  await React.act(async () => { trigger.focus(); trigger.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowDown", bubbles: true })); });
  assert.equal(trigger.getAttribute("aria-expanded"), "true");
  const checkboxes = [...view.host.querySelectorAll('.ax-multi-select__option input[type="checkbox"]')];
  assert.equal(document.activeElement, checkboxes[0]); assert.equal(checkboxes[2].disabled, true);
  await React.act(async () => checkboxes[0].click());
  assert.deepEqual(changes.at(-1), ["a", "b"]);
  await React.act(async () => view.host.querySelector('button[aria-label="移除 选项 B"]').click());
  assert.deepEqual(changes.at(-1), ["a"]);
  await React.act(async () => view.host.querySelector('button[aria-label="清空标签"]').click());
  assert.deepEqual(changes.at(-1), []);
  await React.act(async () => view.host.querySelector('[aria-label="标签"] input:not(:disabled)')?.click());
  const popup = view.host.querySelector('.ax-multi-select__list');
  await React.act(async () => { popup.querySelector("input").dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true })); });
  assert.equal(view.host.querySelector('.ax-multi-select__list'), null); assert.equal(document.activeElement, trigger);
  await view.unmount();
});

test("React Cascader invalidates lower levels when a parent changes and emits full paths", async () => {
  const changes = [];
  const options = [{ value: "zj", label: "浙江", children: [{ value: "hz", label: "杭州", children: [{ value: "xh", label: "西湖" }] }] }, { value: "js", label: "江苏" }];
  const view = await mount(h(Cascader, { label: "地区", options, error: "请选择地区", onChange: (value, path) => changes.push({ value, path: path.map((item) => item.label) }) }));
  assert.equal(view.host.querySelector("fieldset legend").textContent, "地区");
  assert.equal(view.host.querySelectorAll("select").length, 1);
  assert.equal(view.host.querySelector("select").getAttribute("aria-invalid"), "true");
  await React.act(async () => setSelectValue(view.host.querySelectorAll("select")[0], "zj"));
  assert.deepEqual(changes.at(-1), { value: ["zj"], path: ["浙江"] });
  assert.equal(view.host.querySelectorAll("select").length, 2);
  await React.act(async () => setSelectValue(view.host.querySelectorAll("select")[1], "hz"));
  assert.deepEqual(changes.at(-1), { value: ["zj", "hz"], path: ["浙江", "杭州"] });
  assert.equal(view.host.querySelectorAll("select").length, 3);
  await React.act(async () => setSelectValue(view.host.querySelectorAll("select")[0], "js"));
  assert.deepEqual(changes.at(-1), { value: ["js"], path: ["江苏"] });
  assert.equal(view.host.querySelectorAll("select").length, 1);
  await React.act(async () => view.host.querySelector('button[aria-label="清空地区"]').click());
  assert.deepEqual(changes.at(-1), { value: [], path: [] });
  await view.unmount();
});

test("React choice groups preserve option order, radio names and switch semantics", async () => {
  const boxes = [];
  const checkboxView = await mount(h(CheckboxGroup, { legend: "权限", options: [{ value: "a", label: "读取" }, { value: "b", label: "编辑" }, { value: "c", label: "删除" }], defaultValue: ["b"], hint: "可多选", error: "至少一项", onChange: (value) => boxes.push(value) }));
  assert.equal(checkboxView.host.querySelector("legend").textContent, "权限"); assert.equal(checkboxView.host.querySelector('[role="alert"]').textContent, "至少一项");
  await React.act(async () => checkboxView.host.querySelector('input[value="a"]').click());
  assert.deepEqual(boxes.at(-1), ["a", "b"]);
  await React.act(async () => checkboxView.host.querySelector('input[value="b"]').click());
  assert.deepEqual(boxes.at(-1), ["a"]);
  await checkboxView.unmount();

  let radio = "";
  const radioView = await mount(h(RadioGroup, { legend: "方案", name: "plan", options: [{ value: "a", label: "方案 A" }, { value: "b", label: "方案 B" }], defaultValue: "b", onChange: (value) => { radio = value; } }));
  const radios = [...radioView.host.querySelectorAll('input[type="radio"]')];
  assert.equal(radios[0].name, "plan"); assert.equal(radios[1].checked, true);
  await React.act(async () => radios[0].click());
  assert.equal(radio, "a"); assert.equal(radios[0].checked, true);
  await radioView.unmount();

  const switches = [];
  const switchView = await mount(h(SwitchGroup, { legend: "通知", options: [{ value: "mail", label: "邮件" }, { value: "push", label: "推送" }], defaultValue: ["mail"], onChange: (value) => switches.push(value) }));
  const inputs = [...switchView.host.querySelectorAll('input[role="switch"]')];
  await React.act(async () => inputs[1].click());
  assert.deepEqual(switches.at(-1), ["mail", "push"]);
  await React.act(async () => inputs[0].click());
  assert.deepEqual(switches.at(-1), ["push"]);
  await switchView.unmount();
});

test("React FileDropzone returns file arrays for selection and drag-drop without uploading", async () => {
  const received = [];
  const view = await mount(h(FileDropzone, { label: "上传附件", description: "选择或拖放", onFiles: (files) => received.push(files.map((file) => file.name)) }));
  const input = view.host.querySelector('input[type="file"]');
  const selected = [new dom.window.File(["a"], "a.txt"), new dom.window.File(["b"], "b.txt")];
  Object.defineProperty(input, "files", { configurable: true, value: fileList(selected) });
  await React.act(async () => input.dispatchEvent(new dom.window.Event("change", { bubbles: true })));
  assert.deepEqual(received.at(-1), ["a.txt", "b.txt"]);
  const label = view.host.querySelector("label");
  await React.act(async () => label.dispatchEvent(new dom.window.Event("dragenter", { bubbles: true, cancelable: true })));
  assert.equal(label.getAttribute("data-dragging"), "true");
  const dropped = [new dom.window.File(["c"], "c.txt")]; const drop = new dom.window.Event("drop", { bubbles: true, cancelable: true });
  Object.defineProperty(drop, "dataTransfer", { value: { files: fileList(dropped) } });
  await React.act(async () => label.dispatchEvent(drop));
  assert.deepEqual(received.at(-1), ["c.txt"]); assert.equal(label.hasAttribute("data-dragging"), false);
  await view.unmount();
});

test("React upload progress and controlled queue expose statuses and operation intents", async () => {
  const progressView = await mount(h("div", null,
    h(UploadProgress, { status: "uploading", label: "未知进度" }),
    h(UploadProgress, { status: "uploading", value: 42, label: "确定进度" }),
    h(UploadProgress, { status: "error", value: 70, label: "失败进度" }),
    h(UploadProgress, { status: "success", value: 30, label: "成功进度" }),
  ));
  const bars = [...progressView.host.querySelectorAll('[role="progressbar"]')];
  assert.equal(bars[0].hasAttribute("aria-valuenow"), false);
  assert.equal(bars[1].getAttribute("aria-valuenow"), "42"); assert.equal(bars[1].parentElement.querySelector(".ax-upload-progress__value").textContent, "42%");
  assert.equal(bars[2].getAttribute("aria-valuenow"), "70"); assert.equal(bars[2].parentElement.querySelector('[role="status"]').textContent, "上传失败");
  assert.equal(bars[3].getAttribute("aria-valuenow"), "100"); assert.equal(bars[3].parentElement.querySelector(".ax-upload-progress__value").textContent, "100%");
  await progressView.unmount();

  const empty = await mount(h(UploadQueue, { items: [] }));
  assert.equal(empty.host.querySelector('[role="status"]').textContent, "暂无上传任务");
  await empty.unmount();
  const inert = await mount(h(UploadQueue, { items: [{ id: "q", name: "等待文件", status: "uploading", progress: 10 }, { id: "e", name: "失败文件", status: "error", progress: 20 }] }));
  assert.equal(inert.host.querySelectorAll("button").length, 0);
  await inert.unmount();

  const calls = []; const items = [
    { id: "1", name: "等待文件", status: "queued" },
    { id: "2", name: "失败文件", status: "error", progress: 30, error: "网络中断" },
    { id: "3", name: "完成文件", status: "success", size: 2048 },
  ];
  const queueView = await mount(h(UploadQueue, { items, onCancel: (id) => calls.push(["cancel", id]), onRetry: (id) => calls.push(["retry", id]), onRemove: (id) => calls.push(["remove", id]) }));
  const rows = [...queueView.host.querySelectorAll(".ax-upload-queue__item")];
  assert.equal(rows[1].querySelector('[role="alert"]').textContent, "网络中断");
  assert.match(rows[2].textContent, /2\.0 KB/);
  await React.act(async () => rows[0].querySelectorAll("button")[0].click());
  await React.act(async () => rows[1].querySelectorAll("button")[0].click());
  await React.act(async () => rows[2].querySelectorAll("button")[0].click());
  assert.deepEqual(calls, [["cancel", "1"], ["retry", "2"], ["remove", "3"]]);
  await queueView.unmount();
});

test("React Upload composes FileDropzone and UploadQueue without network side effects", async () => {
  const originalFetch = globalThis.fetch; let networkCalls = 0; globalThis.fetch = async () => { networkCalls += 1; return {}; };
  const files = [];
  const view = await mount(h(Upload, { label: "上传文件", items: [{ id: "one", name: "已选文件", status: "queued", progress: 0 }], onFiles: (selected) => files.push(selected.map((file) => file.name)), onCancel: () => {} }));
  const input = view.host.querySelector('input[type="file"]');
  Object.defineProperty(input, "files", { configurable: true, value: fileList([new dom.window.File(["x"], "x.txt")]) });
  await React.act(async () => input.dispatchEvent(new dom.window.Event("change", { bubbles: true })));
  assert.deepEqual(files, [["x.txt"]]); assert.equal(networkCalls, 0); assert.equal(view.host.querySelector(".ax-upload-queue__item").textContent.includes("已选文件"), true);
  await view.unmount(); if (originalFetch) globalThis.fetch = originalFetch; else delete globalThis.fetch;
});
