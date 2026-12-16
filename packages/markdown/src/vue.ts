/**
 * @file vue.ts
 * @author zhaoxiaowei
 * @date 2026/12/16
 * @responsibility Render safe Markdown and document viewers with native Vue render functions.
 */
import { computed, defineComponent, h, ref, type PropType, type VNode, type VNodeChild } from "vue";
import { extractHeadings, highlightCode, languageLabel, parseMarkdown, safeHref, type InlineNode, type MarkdownNode, type MarkdownOptions } from "./core.js";

export type VueMarkdownLinkHandler = (href: string, event: MouseEvent) => void;
const cls = (...parts: Array<string | false | undefined>) => parts.filter(Boolean).join(" ");

export const SyntaxHighlight = defineComponent({
  name: "AxiomSyntaxHighlight",
  props: { code: { type: String, required: true }, language: { type: String, default: "" }, copyable: Boolean, className: String },
  setup(props) {
    const copyState = ref<"idle" | "copied" | "failed">("idle");
    const copy = async () => {
      try { if (!navigator.clipboard?.writeText) throw new Error("Clipboard unavailable"); await navigator.clipboard.writeText(props.code); copyState.value = "copied"; }
      catch { copyState.value = "failed"; }
    };
    return () => {
      const tokens = highlightCode(props.code, props.language);
      return h("pre", { class: cls("ax-code-block", "ax-md-code", props.className), "data-language": props.language || undefined }, [
        h("code", tokens.map((token, index) => h("span", { key: index, class: "ax-syntax--" + token.type }, token.value))),
        props.copyable ? h("button", { type: "button", class: "ax-code-copy", onClick: () => void copy() }, copyState.value === "copied" ? "已复制" : copyState.value === "failed" ? "复制失败" : "复制") : null,
        props.copyable ? h("span", { class: "ax-sr-only", role: "status", "aria-live": "polite" }, copyState.value === "copied" ? "代码已复制到剪贴板" : copyState.value === "failed" ? "复制失败，请手动选择代码" : "代码块") : null,
      ]);
    };
  },
});
export const CodeBlock = defineComponent({
  name: "AxiomMarkdownCodeBlock",
  props: { code: String, language: { type: String, default: "" }, copyable: { type: Boolean, default: true }, className: String },
  setup(props, { slots }) {
    const slotValue = () => slots.default?.().map((node) => typeof node.children === "string" ? node.children : "").join("") ?? "";
    return () => h(SyntaxHighlight, { code: props.code ?? slotValue(), language: props.language, copyable: props.copyable, ...(props.className ? { className: props.className } : {}) });
  },
});
export const InlineCode = defineComponent({ name: "AxiomInlineCode", setup(_, { slots }) { return () => h("code", { class: "ax-md-inline-code" }, slots.default?.()); } });
export const Math = defineComponent({
  name: "AxiomMath",
  props: { value: { type: String, required: true }, block: Boolean, label: String, className: String },
  setup(props) { return () => h(props.block ? "div" : "span", { class: cls("ax-md-math", props.block && "ax-md-math--block", props.className), role: "math", "aria-label": props.label ?? props.value }, props.value); },
});
export const Table = defineComponent({
  name: "AxiomMarkdownTable",
  props: {
    headers: { type: Array as PropType<string[]>, required: true }, rows: { type: Array as PropType<string[][]>, required: true },
    align: Array as PropType<Array<"start" | "center" | "end" | undefined>>, caption: String, className: String,
  },
  setup(props) {
    return () => h("div", { class: cls("ax-md-table-wrap", props.className), tabindex: 0 }, [
      h("table", { class: "ax-md-table" }, [
        props.caption ? h("caption", props.caption) : null,
        h("thead", [h("tr", props.headers.map((cell, index) => h("th", { key: index, scope: "col", style: { textAlign: props.align?.[index] } }, cell)))]),
        h("tbody", props.rows.map((row, rowIndex) => h("tr", { key: rowIndex }, row.map((cell, index) => h("td", { key: index, style: { textAlign: props.align?.[index] } }, cell))))),
      ]),
    ]);
  },
});
export const Citation = defineComponent({
  name: "AxiomMarkdownCitation",
  props: { index: [String, Number] as PropType<string | number>, id: String, title: String, href: String, className: String },
  setup(props, { slots }) {
    return () => {
      const target = props.href ? safeHref(props.href) : undefined;
      const label = slots.default?.() ?? props.title ?? props.id ?? props.index ?? "";
      const children = [props.index !== undefined ? h("span", { class: "ax-md-citation-index" }, String(props.index)) : null, label];
      return target
        ? h("a", { class: cls("ax-md-citation-card", props.className), href: target, title: props.title, rel: /^https?:/i.test(target) ? "noreferrer noopener" : undefined }, children)
        : h("span", { class: cls("ax-md-citation-card", props.className) }, children);
    };
  },
});
export const RichContent = defineComponent({ name: "AxiomRichContent", props: { className: String }, setup(props, { slots }) { return () => h("div", { class: cls("ax-md", "ax-md-rich", props.className) }, slots.default?.()); } });

function renderInline(nodes: readonly InlineNode[], onLinkClick?: VueMarkdownLinkHandler): VNodeChild[] {
  return nodes.map((node, index) => {
    if (node.type === "text") return node.value;
    if (node.type === "strong") return h("strong", { key: index }, renderInline(node.children, onLinkClick));
    if (node.type === "emphasis") return h("em", { key: index }, renderInline(node.children, onLinkClick));
    if (node.type === "delete") return h("del", { key: index }, renderInline(node.children, onLinkClick));
    if (node.type === "inlineCode") return h("code", { key: index, class: "ax-md-inline-code" }, node.value);
    if (node.type === "break") return h("br", { key: index });
    if (node.type === "inlineMath") return h("span", { key: index, class: "ax-md-math", role: "math", "aria-label": node.value }, node.value);
    if (node.type === "citation") return h("sup", { key: index, class: "ax-md-citation" }, [h("span", { "aria-label": "引用 " + node.id }, "[" + (node.label ?? node.id) + "]")]);
    return h("a", {
      key: index, class: "ax-md-link", href: node.href, title: node.title, rel: /^https?:/i.test(node.href) ? "noreferrer noopener" : undefined,
      onClick: onLinkClick ? (event: MouseEvent) => onLinkClick(node.href, event) : undefined,
    }, renderInline(node.children, onLinkClick));
  });
}
function renderBlock(node: MarkdownNode, onLinkClick?: VueMarkdownLinkHandler): VNode {
  if (node.type === "paragraph") return h("p", renderInline(node.children, onLinkClick));
  if (node.type === "heading") return h("h" + node.depth, { id: node.id, class: "ax-md-heading ax-md-heading--" + node.depth }, renderInline(node.children, onLinkClick));
  if (node.type === "blockquote") return h("blockquote", node.children.map((child) => renderBlock(child, onLinkClick)));
  if (node.type === "codeBlock") return h("div", { class: "ax-md-code-wrap", "data-pending": node.pending || undefined }, [
    h("div", { class: "ax-md-code-label" }, [h("span", languageLabel(node.language)), node.pending ? h("span", { role: "status" }, "正在接收代码") : null]),
    h(SyntaxHighlight, { code: node.value, copyable: true, ...(node.language ? { language: node.language } : {}) }),
  ]);
  if (node.type === "mathBlock") return h("div", { class: "ax-md-math ax-md-math--block", role: "math", "aria-label": node.value }, node.value);
  if (node.type === "thematicBreak") return h("hr", { class: "ax-md-divider" });
  if (node.type === "list") return h(node.ordered ? "ol" : "ul", { start: node.ordered && node.start !== 1 ? node.start : undefined }, node.items.map((item) => h("li", item.map((child) => renderBlock(child, onLinkClick)))));
  const head = h("thead", [h("tr", node.headers.map((cell, index) => h("th", { key: index, scope: "col", style: { textAlign: node.align[index] } }, renderInline(cell, onLinkClick))))]);
  const body = h("tbody", node.rows.map((row, rowIndex) => h("tr", { key: rowIndex }, row.map((cell, index) => h("td", { key: index, style: { textAlign: node.align[index] } }, renderInline(cell, onLinkClick))))));
  return h("div", { class: "ax-md-table-wrap", tabindex: 0 }, [h("table", { class: "ax-md-table" }, [head, body])]);
}
const commonProps = {
  source: { type: String, required: true }, options: Object as PropType<MarkdownOptions>, className: String, onLinkClick: Function as PropType<VueMarkdownLinkHandler>,
};

export const Markdown = defineComponent({
  name: "AxiomMarkdown",
  props: commonProps,
  setup(props) {
    const document = computed(() => parseMarkdown(props.source ?? "", props.options ?? {}));
    return () => h("div", { class: cls("ax-md", props.className) }, document.value.children.map((node) => renderBlock(node, props.onLinkClick)));
  },
});
export const MarkdownViewer = defineComponent({
  name: "AxiomMarkdownViewer",
  props: { ...commonProps, title: String, showToc: { type: Boolean, default: true } },
  setup(props) {
    const document = computed(() => parseMarkdown(props.source ?? "", props.options ?? {}));
    const headings = computed(() => extractHeadings(document.value));
    return () => h("div", { class: cls("ax-md-viewer", props.className) }, [
      props.title ? h("header", { class: "ax-md-viewer__header" }, [h("h1", props.title)]) : null,
      h("div", { class: "ax-md-viewer__layout" }, [
        h("article", { class: "ax-md" }, document.value.children.map((node) => renderBlock(node, props.onLinkClick))),
        props.showToc && headings.value.length ? h("nav", { class: "ax-md-toc", "aria-label": "目录" }, [
          h("strong", "目录"),
          h("ol", headings.value.map((heading) => h("li", { key: heading.id, "data-depth": heading.depth }, [h("a", { href: "#" + heading.id }, heading.text)]))),
        ]) : null,
      ]),
    ]);
  },
});
export const StreamingMarkdown = defineComponent({
  name: "AxiomStreamingMarkdown",
  props: { ...commonProps, busy: { type: Boolean, default: false } },
  setup(props) {
    return () => h("div", { class: cls("ax-md-streaming", props.className), "aria-busy": props.busy || undefined, "aria-live": props.busy ? "polite" : undefined }, [
      h(Markdown, { source: props.source ?? "", ...(props.options ? { options: props.options } : {}), ...(props.onLinkClick ? { onLinkClick: props.onLinkClick } : {}) }),
      props.busy ? h("span", { class: "ax-md-streaming__cursor", "aria-hidden": "true" }) : null,
    ]);
  },
});
export const DocumentViewer = defineComponent({
  name: "AxiomDocumentViewer",
  props: { ...commonProps, title: String, showToc: { type: Boolean, default: true } },
  setup(props, { slots }) {
    return () => h("section", { class: cls("ax-document-viewer", props.className) }, [
      h("header", { class: "ax-document-viewer__header" }, [props.title ? h("h1", props.title) : null, slots.meta ? h("div", { class: "ax-document-viewer__meta" }, slots.meta()) : null]),
      h(MarkdownViewer, { source: props.source ?? "", showToc: props.showToc, ...(props.options ? { options: props.options } : {}), ...(props.onLinkClick ? { onLinkClick: props.onLinkClick } : {}) }),
    ]);
  },
});

export const AxiomSyntaxHighlight = SyntaxHighlight;
export const AxiomCodeBlock = CodeBlock;
export const AxiomInlineCode = InlineCode;
export const AxiomMath = Math;
export const AxiomTable = Table;
export const AxiomCitation = Citation;
export const AxiomRichContent = RichContent;
export const AxiomMarkdown = Markdown;
export const AxiomMarkdownViewer = MarkdownViewer;
export const AxiomStreamingMarkdown = StreamingMarkdown;
export const AxiomDocumentViewer = DocumentViewer;
