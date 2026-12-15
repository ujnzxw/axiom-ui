/** @file components.test.mjs @author zhaoxiaowei @date 2026/12/15 */
import assert from "node:assert/strict";
import test from "node:test";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import * as Axiom from "../dist/index.js";

test("React primitives render accessible names and stable contracts", () => {
  const button = renderToStaticMarkup(React.createElement(Axiom.IconButton, { icon: "search", label: "搜索" }));
  assert.match(button, /aria-label="搜索"/);
  const table = renderToStaticMarkup(React.createElement(Axiom.DataTable, { caption: "工单", rows: [{ id: 1 }], columns: [{ key: "id", header: "编号", cell: (row) => row.id }], rowKey: (row) => String(row.id) }));
  assert.match(table, /<caption class="ax-sr-only">工单<\/caption>/);
  const status = renderToStaticMarkup(React.createElement(Axiom.RuntimeStatus, { state: "waiting-approval" }));
  assert.match(status, /等待用户授权/);
});

test("streaming state is explicit rather than timer-driven", () => {
  const html = renderToStaticMarkup(React.createElement(Axiom.StreamingText, { text: "已完成的文本", streaming: true }));
  assert.match(html, /aria-busy="true"/);
  assert.match(html, /ax-streaming-text__cursor/);
});
