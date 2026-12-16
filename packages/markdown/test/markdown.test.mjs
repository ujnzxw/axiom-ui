/** @file markdown.test.mjs @author zhaoxiaowei @date 2026/12/16 */
import assert from "node:assert/strict";
import test from "node:test";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { createSSRApp, h } from "vue";
import { renderToString } from "vue/server-renderer";
import { extractHeadings, highlightCode, parseMarkdown, plainText, safeHref } from "../dist/core.js";
import { Markdown, MarkdownViewer, StreamingMarkdown, SyntaxHighlight } from "../dist/react.js";
import { AxiomDocumentViewer, AxiomMarkdown, AxiomStreamingMarkdown, AxiomSyntaxHighlight } from "../dist/vue.js";

const sample = [
  "# 设计系统",
  "",
  "这是 **重要** 与 *克制* 的正文，包含 `inline`、[安全链接](https://example.org/docs \"文档\") 和引用 [@source-1]。",
  "",
  "> 引用中的中文段落",
  "",
  "- 第一项",
  "- 第二项",
  "",
  "| 名称 | 数值 |",
  "| :--- | ---: |",
  "| 间距 | 8px |",
  "",
  "$$a + b = c$$",
  "",
  "$$",
  "E = mc²",
  "$$",
  "",
  "## 代码",
  "",
  "```ts",
  "const answer = 42; // 注释",
  "```",
].join("\n");

test("core parser produces typed content for Chinese Markdown", () => {
  const doc = parseMarkdown(sample);
  assert.equal(doc.children[0]?.type, "heading");
  assert.equal(doc.children[0]?.id, "设计系统");
  assert.match(plainText(doc), /重要.*克制.*inline/s);
  assert.equal(extractHeadings(doc).length, 2);
  assert.ok(doc.children.some((node) => node.type === "blockquote"));
  assert.ok(doc.children.some((node) => node.type === "list" && node.items.length === 2));
  assert.ok(doc.children.some((node) => node.type === "table" && node.rows.length === 1));
  assert.ok(doc.children.some((node) => node.type === "codeBlock" && node.language === "ts"));
  assert.ok(doc.children.some((node) => node.type === "mathBlock" && node.value === "E = mc²"));
  const paragraph = doc.children[1];
  assert.equal(paragraph?.type, "paragraph");
  assert.ok(paragraph.children.some((node) => node.type === "link" && node.href === "https://example.org/docs"));
  assert.ok(paragraph.children.some((node) => node.type === "citation" && node.id === "source-1"));
});

test("raw HTML and executable URLs never become executable markup", () => {
  const source = "<script>alert('x')</script> [危险](javascript:alert(1)) [数据](data:text/html,bad) [正常](https://example.org)";
  const doc = parseMarkdown(source);
  assert.equal(doc.children.filter((node) => node.type !== "paragraph").length, 0);
  assert.equal(safeHref("javascript:alert(1)"), undefined);
  assert.equal(safeHref("data:text/html,bad"), undefined);
  assert.equal(safeHref("https://example.org"), "https://example.org");
  const react = renderToStaticMarkup(React.createElement(Markdown, { source }));
  assert.doesNotMatch(react, /<script|javascript:|data:text\/html/);
  assert.match(react, /&lt;script&gt;/);
  assert.match(react, /href="https:\/\/example.org"/);
});

test("streaming incomplete Markdown remains stable and reports only caller-driven status", () => {
  const source = "## 标题\n\n```ts\nconst pending =";
  const doc = parseMarkdown(source);
  const block = doc.children.at(-1);
  assert.equal(block?.type, "codeBlock");
  assert.equal(block.pending, true);
  const react = renderToStaticMarkup(React.createElement(StreamingMarkdown, { source, busy: true }));
  assert.match(react, /aria-busy="true"/);
  assert.match(react, /正在接收代码/);
});

test("React viewer, syntax tokens and copy affordance render safely", () => {
  const html = renderToStaticMarkup(React.createElement(MarkdownViewer, { source: sample, title: "文档标题" }));
  assert.match(html, /ax-md-viewer/);
  assert.match(html, /ax-md-toc/);
  assert.match(html, /href="#代码"/);
  assert.match(html, /ax-md-table-wrap/);
  assert.match(html, /ax-md-code/);
  assert.match(html, /ax-code-copy/);
  const syntax = renderToStaticMarkup(React.createElement(SyntaxHighlight, { code: "<img src=x onerror=alert(1)>", language: "html", copyable: true }));
  assert.doesNotMatch(syntax, /<img/);
  assert.match(syntax, /&lt;img/);
  const tokens = highlightCode("const value = 42; // note", "ts");
  assert.ok(tokens.some((token) => token.type === "keyword" && token.value === "const"));
  assert.ok(tokens.some((token) => token.type === "number" && token.value === "42"));
  assert.ok(tokens.some((token) => token.type === "comment"));
});

test("Vue viewer, streaming and syntax components preserve the same contracts", async () => {
  const markdown = await renderToString(createSSRApp({ render: () => h(AxiomMarkdown, { source: sample }) }));
  assert.match(markdown, /id="设计系统"/);
  assert.match(markdown, /ax-md-table-wrap/);
  assert.match(markdown, /href="https:\/\/example.org\/docs"/);
  const streaming = await renderToString(createSSRApp({ render: () => h(AxiomStreamingMarkdown, { source: "## 标题\n\n```ts\nconst pending =", busy: true }) }));
  assert.match(streaming, /aria-busy="true"/);
  assert.match(streaming, /正在接收代码/);
  const document = await renderToString(createSSRApp({ render: () => h(AxiomDocumentViewer, { source: sample, title: "Vue 文档" }) }));
  assert.match(document, /ax-document-viewer/);
  assert.match(document, /ax-md-toc/);
  const unsafe = await renderToString(createSSRApp({ render: () => h(AxiomMarkdown, { source: "<script>alert(1)</script> [x](javascript:alert(1))" }) }));
  assert.doesNotMatch(unsafe, /<script|javascript:/);
  assert.match(unsafe, /&lt;script&gt;/);
  const syntax = await renderToString(createSSRApp({ render: () => h(AxiomSyntaxHighlight, { code: "const value = 42;", language: "ts", copyable: true }) }));
  assert.match(syntax, /ax-syntax--keyword/);
  assert.match(syntax, /ax-code-copy/);
});
