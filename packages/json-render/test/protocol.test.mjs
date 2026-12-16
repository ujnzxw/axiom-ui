/** @file protocol.test.mjs @author zhaoxiaowei @date 2026/12/15 */
import assert from "node:assert/strict";
import test from "node:test";
import { ActionRegistry, applyPatch, MAX_DEPTH, MAX_NODES, negotiateVersion, PROTOCOL_VERSION, resolveBinding, validateDocument } from "../dist/index.js";

const base = { version: PROTOCOL_VERSION, root: { id: "root", type: "Stack", children: [{ id: "title", type: "Heading", props: { text: "任务计划" } }] } };
test("accepts declared components and rejects unknown components or unsafe props", () => {
  assert.equal(validateDocument(base).valid, true);
  assert.equal(validateDocument({ ...base, root: { id: "x", type: "RawHtml", props: { html: "<script>alert(1)</script>" } } }).valid, false);
  assert.equal(validateDocument({ ...base, root: { id: "x", type: "Button", props: { label: "x", action: "javascript:alert(1)" } } }).valid, false);
});
test("streaming patches are bounded and leave invalid documents untouched", () => {
  const patched = applyPatch(base, { op: "appendText", id: "title", text: " · 已更新" });
  assert.equal(patched.root.children?.[0]?.props?.text, "任务计划 · 已更新");
  assert.equal(base.root.children?.[0]?.props?.text, "任务计划");
});
test("actions require explicit registration", async () => {
  const registry = new ActionRegistry(); let called = false;
  registry.register("ticket.confirm", () => { called = true; return { ok: true }; });
  await registry.dispatch({ action: "ticket.confirm" });
  assert.equal(called, true);
  await assert.rejects(() => registry.dispatch({ action: "shell.exec" }), /not registered/);
});
test("version negotiation is explicit and unknown versions fail closed", () => {
  assert.equal(negotiateVersion(PROTOCOL_VERSION), PROTOCOL_VERSION);
  assert.equal(negotiateVersion("axiom-ui/v99"), null);
  assert.equal(validateDocument({ ...base, version: "axiom-ui/v2" }).valid, false);
});
test("node and depth budgets reject unbounded documents", () => {
  const wide = { version: PROTOCOL_VERSION, root: { id: "root", type: "Stack", children: Array.from({ length: MAX_NODES + 1 }, (_, index) => ({ id: `n${index}`, type: "Text", props: { text: "x" } })) } };
  assert.equal(validateDocument(wide).valid, false);
  let nested = { id: "leaf", type: "Text", props: { text: "x" } };
  for (let index = 0; index <= MAX_DEPTH; index += 1) nested = { id: `stack${index}`, type: "Stack", children: [nested] };
  assert.equal(validateDocument({ version: PROTOCOL_VERSION, root: nested }).valid, false);
});
test("bindings cannot traverse prototypes and unsafe action params are rejected", () => {
  assert.equal(resolveBinding({ $bind: "constructor.prototype" }, {}), undefined);
  const params = JSON.parse('{"ok":true,"__proto__":{"polluted":true}}');
  assert.equal(validateDocument({ ...base, root: { id: "button", type: "Button", props: { label: "go", action: { action: "ticket.confirm", params } } } }).valid, false);
});
test("invalid streaming patches leave the source document untouched", () => {
  assert.throws(() => applyPatch(base, { op: "updateProps", id: "missing", props: { text: "x" } }), /does not exist/);
  assert.throws(() => applyPatch(base, { op: "removeNode", id: "root" }), /root node cannot be removed/);
  assert.equal(base.root.children?.[0]?.props?.text, "任务计划");
});

test("duplicate node ids and unsafe navigation sources are rejected", () => {
  assert.equal(validateDocument({ ...base, root: { ...base.root, children: [...base.root.children, base.root.children[0]] } }).valid, false);
  const source = (href) => ({ version: PROTOCOL_VERSION, root: { id: "root", type: "Citation", props: { index: 1, href } } });
  assert.equal(validateDocument(source("javascript:alert(1)")).valid, false);
  assert.equal(validateDocument(source("data:text/html,boom")).valid, false);
  assert.equal(validateDocument(source("https://example.org/docs#intro")).valid, true);
});

test("bound text cannot be overwritten by a literal streaming append", () => {
  const document = { version: PROTOCOL_VERSION, root: { id: "title", type: "Heading", props: { text: { $bind: "heading" } } }, state: { heading: "原内容" } };
  assert.equal(validateDocument(document).valid, true);
  assert.throws(() => applyPatch(document, { op: "appendText", id: "title", text: "追加" }), /bound value/);
  assert.deepEqual(document.root.props.text, { $bind: "heading" });
  assert.equal(validateDocument({ ...base, root: { id: "input", type: "Input", props: { label: "名称", bind: "__proto__.polluted" } } }).valid, false);
});

test("user edits copy only the nested state path they touch", async () => {
  const { updateField } = await import("../dist/index.js");
  const original = { profile: { name: "旧值", role: "editor" }, untouched: { count: 2 } };
  const next = updateField(original, "profile.name", "新值");
  assert.equal(next.profile.name, "新值"); assert.equal(next.profile.role, "editor"); assert.equal(next.untouched, original.untouched);
  assert.equal(original.profile.name, "旧值");
  assert.throws(() => updateField({ profile: "text" }, "profile.name", "x"), /record/);
});
