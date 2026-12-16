/** @file renderers.test.mjs @author zhaoxiaowei @date 2026/12/16 */
import assert from "node:assert/strict";
import test from "node:test";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { createSSRApp, h } from "vue";
import { renderToString } from "vue/server-renderer";
import { ActionRegistry, PROTOCOL_VERSION } from "../dist/index.js";
import { AxiomDocumentView as ReactView } from "../dist/react.js";
import { AxiomDocumentView as VueView } from "../dist/vue.js";

const document = {
  version: PROTOCOL_VERSION,
  state: { profile: { name: "Ada" } },
  root: {
    id: "root", type: "Stack", children: [
      { id: "title", type: "Heading", props: { text: { $bind: "profile.name" }, level: 1 } },
      { id: "name", type: "Input", props: { label: "姓名", bind: "profile.name" } },
      { id: "confirm", type: "Button", props: { label: "保存", action: { action: "profile.save", confirm: "确认保存？" } } },
      { id: "note", type: "Artifact", props: { title: "结果", icon: "database" } },
    ],
  },
};

test("React renderer resolves bindings, stable control ids and registered actions", () => {
  const actions = new ActionRegistry().register("profile.save", () => undefined);
  const html = renderToStaticMarkup(React.createElement(ReactView, { document, actions }));
  assert.match(html, /<h1[^>]*>Ada<\/h1>/);
  assert.match(html, /<label class="ax-label" for="([^"]+)">姓名<\/label>/);
  assert.match(html, /value="Ada"/);
  assert.doesNotMatch(html, /<button[^>]*disabled[^>]*>保存<\/button>/);
  assert.match(html, /data-axiom-render-version="axiom-ui\/v1"/);
});

test("Vue renderer resolves the same binding and disables actions without handlers", async () => {
  const html = await renderToString(createSSRApp({ render: () => h(VueView, { document, onStateChange: () => {} }) }));
  assert.match(html, /<h1[^>]*>Ada<\/h1>/);
  assert.match(html, /<label class="ax-label" for="([^"]+)">姓名<\/label>/);
  assert.match(html, /value="Ada"/);
  assert.match(html, /<button[^>]*disabled[^>]*>[\s\S]*保存[\s\S]*<\/button>/);
  assert.match(html, /<svg class="ax-icon"[\s\S]*<path d="M3 5a9 3/);
});

test("renderers reject duplicate ids before creating duplicate DOM identities", () => {
  const invalid = { ...document, root: { ...document.root, children: [{ id: "same", type: "Text", props: { text: "A" } }, { id: "same", type: "Text", props: { text: "B" } }] } };
  assert.match(renderToStaticMarkup(React.createElement(ReactView, { document: invalid })), /界面描述未通过验证/);
  return renderToString(createSSRApp({ render: () => h(VueView, { document: invalid }) })).then((html) => assert.match(html, /界面描述未通过验证/));
});
