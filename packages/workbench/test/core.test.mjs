/** @file core.test.mjs @author zhaoxiaowei @date 2026/12/16 @responsibility Verify workbench algorithms and state contracts. */
import assert from "node:assert/strict";
import test from "node:test";
import { buildSplitDiffRows, createCommandRegistry, diffLines, filterTraceEvents, findShortcutConflicts, formatShortcut, formatStructuredValue, groupNotifications, isEditableTarget, matchesShortcut, normalizeShortcut, normalizeWorkspaceState, reorderPanels, resizePanelPair, restoreWorkspace, serializeWorkspace, shortcutFromKeyboard } from "../dist/core.js";

test("workspace layouts normalize, serialize and reject unsupported states", () => {
  const state = normalizeWorkspaceState({ version: 1, orientation: "vertical", panels: [{ id: "a", size: 1, minSize: 100 }, { id: "b", size: 2, tabs: [{ id: "t", title: "Tab" }], activeTab: "t" }] });
  assert.deepEqual(restoreWorkspace(serializeWorkspace(state)), state);
  assert.equal("maxSize" in state.panels[0], false);
  const bounded = normalizeWorkspaceState({ version: 1, orientation: "horizontal", panels: [{ id: "c", size: 2, minSize: 80, maxSize: 320 }] });
  assert.equal(bounded.panels[0].maxSize, 320);
  const mutuallyExclusive = normalizeWorkspaceState({ version: 1, orientation: "horizontal", panels: [{ id: "state", size: 1, collapsed: true, maximized: true }] });
  assert.equal(mutuallyExclusive.panels[0].maximized, true);
  assert.equal(mutuallyExclusive.panels[0].collapsed, undefined);
  assert.deepEqual(restoreWorkspace(serializeWorkspace(bounded)), bounded);
  assert.throws(() => normalizeWorkspaceState({ version: 2, orientation: "horizontal", panels: [] }), /version/);
  assert.throws(() => normalizeWorkspaceState({ version: 1, orientation: "horizontal", panels: [{ id: "a", size: 1 }, { id: "a", size: 1 }] }), /Duplicate/);
  assert.throws(() => normalizeWorkspaceState({ version: 1, orientation: "horizontal", panels: [{ id: "tabs", size: 1, tabs: [{ id: "t", title: "One" }, { id: "t", title: "Two" }] }] }), /Duplicate tab/);
});

test("panel resizing respects minima and reorder is immutable", () => {
  const panels = [{ id: "a", size: 300, minSize: 150 }, { id: "b", size: 300, minSize: 200 }];
  assert.equal(resizePanelPair(panels, 0, 400, 600)[0].size, 400);
  assert.equal(resizePanelPair(panels, 0, -400, 600)[0].size, 150);
  const squeezed = resizePanelPair(panels, 0, -400, 100);
  assert.equal(squeezed[0].size + squeezed[1].size, 100);
  assert.ok(Math.abs(squeezed[0].size - 300 / 7) < 1e-9);
  assert.deepEqual(reorderPanels(panels, 0, 1).map((item) => item.id), ["b", "a"]);
  assert.deepEqual(panels.map((item) => item.id), ["a", "b"]);
});

test("shortcut normalization and conflicts honor scopes", () => {
  const mac = { key: "k", metaKey: true, shiftKey: true };
  const spec = shortcutFromKeyboard(mac, "mac");
  assert.equal(normalizeShortcut(spec), "mod+shift+k");
  assert.equal(matchesShortcut(mac, spec, "mac"), true);
  assert.equal(formatShortcut({ key: "p", mod: true }, "other"), "Ctrl+P");
  const commands = [{ id: "one", title: "One", shortcut: { key: "k", mod: true }, scopes: ["editor"] }, { id: "two", title: "Two", shortcut: { key: "k", mod: true }, scopes: ["global"] }];
  assert.equal(findShortcutConflicts(commands, ["editor", "global"]).length, 1);
  assert.equal(findShortcutConflicts(commands, ["preview"]).length, 0);
  const disjoint = [{ id: "editor-only", title: "Editor", shortcut: { key: "k", mod: true }, scopes: ["editor"] }, { id: "preview-only", title: "Preview", shortcut: { key: "k", mod: true }, scopes: ["preview"] }];
  assert.equal(findShortcutConflicts(disjoint, ["editor", "preview"]).length, 0);
  assert.equal(isEditableTarget({ tagName: "INPUT" }), true);
  assert.equal(isEditableTarget({ tagName: "DIV", getAttribute: () => "textbox" }), true);
  assert.equal(isEditableTarget({ tagName: "DIV", getAttribute: () => null }), false);
});

test("command registry registers, scopes, executes and unregisters", () => {
  let calls = 0; const registry = createCommandRegistry([{ id: "run", title: "Run", run: () => { calls += 1; } }]);
  const dispose = registry.register({ id: "local", title: "Local", scopes: ["editor"] });
  assert.equal(registry.list("editor").some((item) => item.id === "local"), true);
  assert.equal(registry.list("global").some((item) => item.id === "local"), false);
  assert.equal(registry.execute("run"), true); assert.equal(calls, 1);
  dispose(); assert.equal(registry.find("local"), undefined);
  let current = 0; const first = registry.register({ id: "replace", title: "First", run: () => { current = 1; } }); const second = registry.register({ id: "replace", title: "Second", run: () => { current = 2; } }); first(); registry.execute("replace"); assert.equal(current, 2); second(); assert.equal(registry.find("replace"), undefined);
  registry.register({ id: "scoped", title: "Scoped", run: () => { current = 3; } }, "preview"); assert.equal(registry.execute("scoped", "preview"), true); assert.equal(current, 3);
  let editorCalls = 0, previewCalls = 0; registry.register({ id: "shared", title: "Editor command", scopes: ["editor"], run: () => { editorCalls += 1; } }); registry.register({ id: "shared", title: "Preview command", scopes: ["preview"], run: () => { previewCalls += 1; } });
  registry.execute("shared", "editor"); registry.execute("shared", "preview"); assert.deepEqual([editorCalls, previewCalls], [1, 1]);
});

test("notifications group by date and trace filter narrows events", () => {
  const groups = groupNotifications([{ id: "1", title: "A", time: "2026-12-16T10:00:00Z" }, { id: "2", title: "B", time: "2026-12-15T10:00:00Z" }, { id: "3", title: "C", time: "2026-12-16T11:00:00Z" }]);
  assert.deepEqual(groups.map((group) => [group.key, group.items.length]), [["2026-12-16", 2], ["2026-12-15", 1]]);
  const local = groupNotifications([{ id: "4", title: "Local", time: new Date(2026, 11, 16, 0, 30) }, { id: "5", title: "Invalid", time: new Date("invalid") }]);
  assert.deepEqual(local.map((group) => [group.key, group.label]), [["2026-12-16", "2026-12-16"], ["", "未分类"]]);
  const events = [{ id: "a", name: "Read file", status: "success", kind: "file" }, { id: "b", name: "Call API", status: "error", kind: "tool" }];
  assert.deepEqual(filterTraceEvents(events, { status: "error" }).map((item) => item.id), ["b"]);
  assert.deepEqual(filterTraceEvents(events, { kind: "file", query: "read" }).map((item) => item.id), ["a"]);
});

test("line diff tracks additions and removals", () => {
  assert.deepEqual(diffLines("", ""), []);
  const lines = diffLines("a\nb\nc", "a\nx\nc");
  assert.deepEqual(lines.map((line) => line.kind + ":" + line.text), ["equal:a", "remove:b", "add:x", "equal:c"]);
  const split = buildSplitDiffRows(lines);
  assert.deepEqual(split.map((row) => [row.old?.text ?? "", row.new?.text ?? ""]), [["a", "a"], ["b", "x"], ["c", "c"]]);
  const largeBefore = Array.from({ length: 1201 }, (_, index) => "line-" + index).join("\n");
  const largeAfter = largeBefore.replace("line-600", "line-changed");
  const fallback = diffLines(largeBefore, largeAfter);
  assert.deepEqual(fallback.filter((line) => line.kind === "remove").map((line) => line.text), ["line-600"]);
  assert.deepEqual(fallback.filter((line) => line.kind === "add").map((line) => line.text), ["line-changed"]);
});

test("structured data formatting handles repeated references and rich values", () => {
  const shared = [1, 2];
  const text = formatStructuredValue({ first: shared, second: shared, date: new Date("2026-12-16T00:00:00Z"), map: new Map([["key", new Set([1, 2])]]) });
  assert.doesNotMatch(text, /\[circular\]/);
  assert.match(text, /2026-12-16T00:00:00\.000Z/);
  assert.match(text, /"key"/);
});

