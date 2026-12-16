/** @file react.test.mjs @author zhaoxiaowei @date 2026/12/16 @responsibility Verify interactive React workbench components in jsdom. */
import assert from "node:assert/strict";
import test from "node:test";
import { JSDOM } from "jsdom";
const dom = new JSDOM("<!doctype html><div id='root'></div>", { url: "http://localhost" });
const dialogProto = dom.window.HTMLDialogElement?.prototype;
if (dialogProto) { dialogProto.showModal = function () { this.setAttribute("open", ""); }; dialogProto.close = function () { this.removeAttribute("open"); }; }
globalThis.window = dom.window; globalThis.document = dom.window.document; globalThis.HTMLElement = dom.window.HTMLElement;
globalThis.KeyboardEvent = dom.window.KeyboardEvent; globalThis.MouseEvent = dom.window.MouseEvent; globalThis.Event = dom.window.Event;
globalThis.IS_REACT_ACT_ENVIRONMENT = true;
Object.defineProperty(globalThis, "navigator", { configurable: true, value: dom.window.navigator });
const React = await import("react"); const { act } = React; const { createRoot } = await import("react-dom/client");
const w = await import("../dist/react.js");
const { createCommandRegistry } = await import("../dist/core.js");
const h = React.createElement;
async function mount(element) { const host = document.createElement("div"); document.body.append(host); const root = createRoot(host); await act(async () => root.render(element)); return { host, async click(node) { assert.ok(node); await act(async () => { node.dispatchEvent(new MouseEvent("click", { bubbles: true })); }); }, async key(node, key, init = {}) { assert.ok(node); await act(async () => { node.dispatchEvent(new KeyboardEvent("keydown", { key, bubbles: true, ...init })); }); }, async pointer(node, type, clientX, clientY = 0) { assert.ok(node); await act(async () => { node.dispatchEvent(new MouseEvent(type, { bubbles: true, button: 0, clientX, clientY })); }); }, async input(node, value) { assert.ok(node); const setter = Object.getOwnPropertyDescriptor(node.constructor.prototype, "value")?.set; await act(async () => { setter?.call(node, value); node.dispatchEvent(new Event("input", { bubbles: true })); }); }, async rerender(next) { await act(async () => root.render(next)); }, async close() { await act(async () => root.unmount()); host.remove(); } }; }

test("React SplitView and ResizablePanel resize with keyboard", async () => {
  let pair; const view = await mount(h(w.SplitView, { onResize: (a, b) => { pair = [a, b]; } }, h("div", null, "A"), h("div", null, "B")));
  await view.key(view.host.querySelector('[role="separator"]'), "ArrowRight"); assert.deepEqual(pair, [52, 48]); await view.close();
  let size; const panel = await mount(h(w.ResizablePanel, { defaultSize: 280, onResize: (value) => { size = value; } }, h("div", null, "Inspect")));
  const handle = panel.host.querySelector('[role="separator"]');
  await panel.key(handle, "ArrowRight"); assert.equal(size, 296);
  await panel.key(handle, "End"); assert.equal(size, 720);
  await panel.key(handle, "Home"); assert.equal(size, 120);
  handle.setPointerCapture = () => {}; handle.hasPointerCapture = () => true; handle.releasePointerCapture = () => {};
  await panel.pointer(handle, "pointerdown", 100); await panel.pointer(handle, "pointermove", 140); assert.equal(size, 160);
  await panel.close();
});

test("React DraggableTabs selects, reorders and closes", async () => {
  const selected = [], reordered = [], closed = []; const tabs = [{ id: "a", title: "Alpha", content: "A" }, { id: "b", title: "Beta", content: "B" }];
  const view = await mount(h(w.TabGroup, { tabs, activeId: "a", onSelect: (id) => selected.push(id), onReorder: (from, to) => reordered.push([from, to]), onClose: (id) => closed.push(id) }));
  await view.click(view.host.querySelectorAll('[role="tab"]')[1]); assert.deepEqual(selected, ["b"]);
  await view.key(view.host.querySelectorAll('[role="tab"]')[0], "ArrowRight", { altKey: true }); assert.deepEqual(reordered, [[0, 1]]);
  selected.length = 0; const tabButtons = view.host.querySelectorAll('[role="tab"]'); await view.key(tabButtons[0], "ArrowRight"); assert.deepEqual(selected, ["b"]); assert.equal(document.activeElement, tabButtons[1]);
  assert.equal(view.host.querySelector('[role="tabpanel"]').getAttribute("aria-labelledby"), tabButtons[0].id);
  await view.click(view.host.querySelector('[aria-label="关闭 Alpha"]')); assert.deepEqual(closed, ["a"]); await view.close();
});

test("React DraggableTabs skips disabled tabs during roving keyboard navigation", async () => {
  const selected = []; const tabs = [{ id: "a", title: "Alpha", content: "A" }, { id: "b", title: "Beta", content: "B", disabled: true }, { id: "c", title: "Gamma", content: "C" }];
  const view = await mount(h(w.TabGroup, { tabs, activeId: "a", onSelect: (id) => selected.push(id) }));
  const buttons = view.host.querySelectorAll('[role="tab"]');
  await view.key(buttons[0], "ArrowRight");
  assert.deepEqual(selected, ["c"]); assert.equal(document.activeElement, buttons[2]);
  await view.close();
});

test("React DockLayout reorders, maximizes, restores and collapses panels", async () => {
  const initial = { version: 1, orientation: "horizontal", panels: [{ id: "a", title: "Alpha", size: 1 }, { id: "b", title: "Beta", size: 1 }] };
  const view = await mount(h(w.DockLayout, { initial }));
  const reorderButtons = view.host.querySelectorAll(".ax-panel-group__reorder"); assert.equal(reorderButtons.length, 2);
  await view.key(reorderButtons[0], "ArrowRight", { altKey: true }); assert.deepEqual([...view.host.querySelectorAll(".ax-panel-header__title")].map((node) => node.textContent), ["Beta", "Alpha"]);
  await view.click(view.host.querySelector('[aria-label="最大化面板"]')); assert.equal(view.host.querySelectorAll(".ax-panel-group__item").length, 1); assert.ok(view.host.querySelector('[aria-label="还原面板"]'));
  await view.click(view.host.querySelector('[aria-label="还原面板"]')); assert.equal(view.host.querySelectorAll(".ax-panel-group__item").length, 2);
  await view.click(view.host.querySelector('[aria-label="折叠面板"]')); assert.ok(view.host.querySelector(".ax-panel-group__item.is-collapsed")); await view.close();
});

test("React CommandRegistry registers shortcuts and ShortcutRecorder captures chords", async () => {
  let ran = 0; const view = await mount(h(w.CommandRegistry, null, h(w.Shortcut, { id: "save", title: "Save", shortcut: { key: "k", mod: true }, run: () => { ran += 1; } })));
  await act(async () => { document.dispatchEvent(new KeyboardEvent("keydown", { key: "k", ctrlKey: true, bubbles: true })); }); assert.equal(ran, 1); await view.close();
  let plain = 0; const scoped = await mount(h(w.CommandRegistry, null, h(w.Shortcut, { id: "plain", title: "Plain", shortcut: { key: "j" }, run: () => { plain += 1; } })));
  const input = document.createElement("input"); scoped.host.append(input); input.focus(); await scoped.key(input, "j"); assert.equal(plain, 0);
  await act(async () => { document.body.dispatchEvent(new KeyboardEvent("keydown", { key: "j", bubbles: true })); }); assert.equal(plain, 1); await scoped.close();
  let chord; const recorder = await mount(h(w.ShortcutRecorder, { onChange: (value) => { chord = value; } })); const button = recorder.host.querySelector("button");
  await recorder.key(button, "k", { ctrlKey: true }); assert.equal(chord, undefined); await recorder.click(button); await recorder.key(button, "k", { ctrlKey: true }); assert.deepEqual(chord, { key: "k", mod: true }); await recorder.close();
});

test("React CommandPalette executes once and conflict UI reports duplicates", async () => {
  let runs = 0; const registry = createCommandRegistry([{ id: "run", title: "Run task", run: () => { runs += 1; } }]);
  const palette = await mount(h(w.CommandPalette, { open: true, registry, onClose: () => {} }));
  const option = [...document.querySelectorAll('[role="option"]')].find((node) => node.textContent.includes("Run task"));
  await act(async () => { option.dispatchEvent(new MouseEvent("click", { bubbles: true })); }); assert.equal(runs, 1); await palette.close();
  const conflicts = await mount(h(w.ShortcutConflict, { conflicts: [{ shortcut: "mod+k", commandIds: ["save", "search"], scope: "editor" }] }));
  assert.match(conflicts.host.textContent, /1 项快捷键冲突/); assert.match(conflicts.host.textContent, /save 与 search/); await conflicts.close();
});

test("React NotificationCenter exposes filtering, read-all, loading and action callbacks", async () => {
  let readAll = 0, action, filtered; const items = [{ id: "n1", title: "Build finished", time: "2026-12-16", read: false, category: "build", actions: [{ id: "open", label: "Open" }] }, { id: "n2", title: "Access review", time: "2026-12-15", read: true, category: "security" }];
  const view = await mount(h(w.NotificationCenter, { items, onFilterChange: (value) => { filtered = value; }, onReadAll: () => { readAll += 1; }, onAction: (id, actionId) => { action = [id, actionId]; } }));
  assert.match(view.host.textContent, /Build finished/); await view.click([...view.host.querySelectorAll("button")].find((button) => button.textContent.includes("全部标为已读"))); assert.equal(readAll, 1);
  await view.click([...view.host.querySelectorAll(".ax-notification-filter__item")].find((button) => button.textContent === "security")); assert.equal(filtered, "security");
  await view.click([...view.host.querySelectorAll("button")].find((button) => button.textContent === "Open")); assert.deepEqual(action, ["n1", "open"]); await view.close();
  const loadingView = await mount(h(w.NotificationCenter, { items, loading: true })); assert.match(loadingView.host.textContent, /正在加载通知/); assert.doesNotMatch(loadingView.host.textContent, /Build finished/); await loadingView.close();
});

test("React memory and resource components are controlled", async () => {
  let picked; const memory = await mount(h(w.MemoryList, { items: [{ id: "m1", title: "Preferred editor", summary: "Keyboard first" }], onSelect: (id) => { picked = id; } }));
  assert.match(memory.host.textContent, /Preferred editor/); await memory.click(memory.host.querySelector(".ax-memory-card__body")); assert.equal(picked, "m1"); await memory.close();
  let selection = []; const picker = await mount(h(w.ResourcePicker, { resources: [{ id: "r1", title: "Spec.pdf" }, { id: "r2", title: "Notes.md" }], onSelectionChange: (ids) => { selection = ids; } }));
  const checkbox = picker.host.querySelector('input[type="checkbox"]'); await act(async () => { checkbox.click(); }); assert.deepEqual(selection, ["r1"]); assert.equal(checkbox.checked, true);
  await act(async () => { picker.host.querySelectorAll('input[type="checkbox"]')[1].click(); }); assert.deepEqual(selection, ["r1", "r2"]); await picker.close();
  const preselected = await mount(h(w.ResourcePicker, { resources: [{ id: "r3", title: "Brief", selected: true }] })); assert.equal(preselected.host.querySelector('input[type="checkbox"]').checked, true); await preselected.close();
});

test("React KnowledgeBrowser updates query and emits topic selection", async () => {
  let query, selected; const topics = [{ id: "t1", title: "Architecture" }, { id: "t2", title: "Operations" }];
  const view = await mount(h(w.KnowledgeBrowser, { topics, onQueryChange: (value) => { query = value; }, onSelect: (id) => { selected = id; } }, h("div", null, "Content")));
  const input = view.host.querySelector('input[type="search"]'); await view.input(input, "architecture"); assert.equal(query, "architecture"); assert.equal(input.value, "architecture");
  await view.click(view.host.querySelector(".ax-topic-card")); assert.equal(selected, "t1"); await view.close();
});

test("React TraceInspector, DiffViewer, StructuredDataViewer and ArtifactReview render and act", async () => {
  const events = [{ id: "e1", name: "Read file", status: "success", raw: { secret: "raw-only" }, detail: { lines: 12 } }, { id: "e2", name: "Call tool", status: "error" }];
  const trace = await mount(h(w.TraceInspector, { events, allowRaw: false })); assert.match(trace.host.textContent, /Read file/); assert.doesNotMatch(trace.host.textContent, /raw-only/); await trace.close();
  const traceAllowed = await mount(h(w.TraceInspector, { events, allowRaw: true })); await traceAllowed.click([...traceAllowed.host.querySelectorAll("button")].find((button) => button.textContent === "查看技术事件")); assert.match(traceAllowed.host.textContent, /raw-only/); await traceAllowed.close();
  const shared = [1, 2]; const structured = await mount(h(w.StructuredDataViewer, { data: { first: shared, second: shared } })); assert.doesNotMatch(structured.host.textContent, /\[circular\]/); await structured.close();
  const diff = await mount(h(w.DiffViewer, { before: "a\nb", after: "a\nx" })); assert.match(diff.host.textContent, /新增/); assert.match(diff.host.textContent, /删除/); await diff.close();
  const splitDiff = await mount(h(w.DiffViewer, { before: "a\nb", after: "a\nx", mode: "split" })); assert.equal(splitDiff.host.querySelectorAll(".ax-diff-viewer__split-row").length, 2); assert.equal(splitDiff.host.querySelectorAll('[role="cell"]').length, 4); await splitDiff.close();
  let approved; const review = await mount(h(w.ArtifactReview, { artifact: { id: "a1", title: "Report", status: "pending" }, preview: h("p", null, "Preview"), onApprove: (id) => { approved = id; } }));
  await review.click([...review.host.querySelectorAll("button")].find((button) => button.textContent === "批准")); assert.equal(approved, "a1"); await review.close();
});

test("React review status and receipt states remain truthful and selected versions stay valid", async () => {
  const error = await mount(h(w.DeliveryReceipt, { status: "error" })); assert.ok(error.host.querySelector(".ax-badge--danger")); await error.close();
  const pending = await mount(h(w.DeliveryReceipt, { status: "pending" })); assert.ok(pending.host.querySelector(".ax-badge--warning")); await pending.close();
  const unknown = await mount(h(w.DeliveryReceipt, { status: "custom-state" })); assert.ok(unknown.host.querySelector(".ax-badge--neutral")); await unknown.close();
  const versions = [{ id: "v1", label: "One", content: "A" }, { id: "v2", label: "Two", content: "B" }];
  const review = await mount(h(w.ArtifactReview, { artifact: { id: "a1", title: "Report" }, versions, preview: h("p", null, "Preview") }));
  assert.equal(review.host.querySelector('[aria-pressed="true"]').textContent, "Two");
  await review.rerender(h(w.ArtifactReview, { artifact: { id: "a1", title: "Report" }, versions: [{ id: "v3", label: "Three", content: "C" }, { id: "v4", label: "Four", content: "D" }], preview: h("p", null, "Preview") }));
  assert.equal(review.host.querySelector('[aria-pressed="true"]').textContent, "Four");
  assert.equal(review.host.querySelectorAll('[aria-pressed="true"]').length, 1); await review.close();
});

