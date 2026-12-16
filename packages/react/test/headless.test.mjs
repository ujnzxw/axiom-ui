/** @file headless.test.mjs @author zhaoxiaowei @date 2026/12/16 @responsibility Verify unstyled React controls preserve native semantics without Axiom visual classes. */
import assert from "node:assert/strict";
import test from "node:test";
import { JSDOM } from "jsdom";

const dom = new JSDOM("<!doctype html><div id='root'></div>", { url: "http://localhost" });
const dialogProto = dom.window.HTMLDialogElement?.prototype;
if (dialogProto) { dialogProto.showModal = function () { this.setAttribute("open", ""); }; dialogProto.close = function () { this.removeAttribute("open"); }; }
globalThis.window = dom.window; globalThis.document = dom.window.document; globalThis.HTMLElement = dom.window.HTMLElement; globalThis.Node = dom.window.Node;
globalThis.Event = dom.window.Event; globalThis.KeyboardEvent = dom.window.KeyboardEvent; globalThis.MouseEvent = dom.window.MouseEvent; globalThis.IS_REACT_ACT_ENVIRONMENT = true;
const React = await import("react"); const { act } = React; const { createRoot } = await import("react-dom/client");
const Headless = await import("../dist/headless.js");

test("React headless entry keeps native controls and removes Axiom visual classes by default", async () => {
  const root = createRoot(document.getElementById("root"));
  await act(async () => root.render(React.createElement("div", { className: "host-shell" }, [
    React.createElement(Headless.Checkbox, { key: "checkbox" }, "接受条件"),
    React.createElement(Headless.Radio, { key: "radio", name: "mode", value: "a" }, "模式甲"),
    React.createElement(Headless.Switch, { key: "switch", label: "立即生效", trackClassName: "host-track" }),
    React.createElement(Headless.Input, { key: "input", className: "host-input", defaultValue: "文本" }),
    React.createElement(Headless.Select, { key: "select", className: "host-select", defaultValue: "a" }, React.createElement("option", { value: "a" }, "甲")),
    React.createElement(Headless.Textarea, { key: "textarea", className: "host-textarea", defaultValue: "内容" }),
  ])));
  assert.equal(document.querySelectorAll('.host-shell input[type="checkbox"]').length, 2);
  assert.equal(document.querySelector('.host-shell input[role="switch"]')?.nextElementSibling?.className, "host-track");
  assert.equal(document.querySelector(".host-input")?.tagName, "INPUT");
  assert.equal(document.querySelector(".host-select")?.tagName, "SELECT");
  assert.equal(document.querySelector(".host-textarea")?.tagName, "TEXTAREA");
  assert.equal(document.querySelector('.host-shell [class*="ax-"]'), null);
  await act(async () => root.unmount());
});

test("React headless overlays and tabs retain behavior while caller classes own presentation", async () => {
  const root = createRoot(document.getElementById("root"));
  let selected = "";
  await act(async () => root.render(React.createElement("div", null, [
    React.createElement(Headless.Dialog, { key: "dialog", open: true, title: "确认", className: "host-dialog", headerClassName: "host-header", bodyClassName: "host-body" }, "内容"),
    React.createElement(Headless.Tooltip, { key: "tooltip", label: "补充说明", className: "host-anchor", panelClassName: "host-panel" }, React.createElement("button", { type: "button" }, "目标")),
    React.createElement(Headless.Menu, { key: "menu", label: "操作", className: "host-menu", items: [{ id: "open", label: "打开", className: "host-item", onSelect: () => undefined }] }),
    React.createElement(Headless.Tabs, { key: "tabs", label: "视图", value: "a", onChange: (id) => { selected = id; }, listClassName: "host-list", tabClassName: "host-tab", panelClassName: "host-panel", items: [{ id: "a", label: "概览", content: "甲" }, { id: "b", label: "设置", content: "乙" }] }),
  ])));
  assert.equal(document.querySelector("dialog")?.className, "host-dialog");
  assert.equal(document.querySelector('.host-header')?.textContent?.includes("确认"), true);
  assert.equal(document.querySelector('[role="tooltip"]')?.className, "host-panel");
  assert.equal(document.querySelector('[role="menu"]')?.className, "host-menu");
  assert.equal(document.querySelector('[role="tab"]')?.className, "host-tab");
  assert.equal(document.querySelector('.ax-dialog, .ax-tooltip, .ax-menu, .ax-tabs'), null);
  assert.equal(selected, "");
  await act(async () => root.unmount());
});
