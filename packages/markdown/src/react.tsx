/**
 * @file react.tsx
 * @author zhaoxiaowei
 * @date 2026/12/16
 * @responsibility Render safe Markdown and document viewers with native React elements.
 */
import { Fragment, useMemo, useState, type MouseEvent, type ReactNode } from "react";
import { extractHeadings, highlightCode, languageLabel, parseMarkdown, safeHref, type InlineNode, type MarkdownNode, type MarkdownOptions } from "./core.js";

export type MarkdownLinkHandler = (href: string, event: MouseEvent<HTMLAnchorElement>) => void;
interface ViewerProps { readonly source: string; readonly options?: MarkdownOptions | undefined; readonly className?: string | undefined; readonly onLinkClick?: MarkdownLinkHandler | undefined; }
const cls = (...parts: Array<string | false | undefined>) => parts.filter(Boolean).join(" ");

/** Copyable, plain-text syntax display. Token values are never interpreted as HTML. */
export function SyntaxHighlight({ code, language = "", copyable = false, className }: { readonly code: string; readonly language?: string | undefined; readonly copyable?: boolean | undefined; readonly className?: string | undefined }) {
  const [copyState, setCopyState] = useState<"idle" | "copied" | "failed">("idle");
  const tokens = useMemo(() => highlightCode(code, language), [code, language]);
  const copy = async () => {
    try { if (!navigator.clipboard?.writeText) throw new Error("Clipboard unavailable"); await navigator.clipboard.writeText(code); setCopyState("copied"); }
    catch { setCopyState("failed"); }
  };
  return (
    <pre className={cls("ax-code-block", "ax-md-code", className)} data-language={language || undefined} data-pending={undefined}>
      <code>{tokens.map((token, index) => <span key={index} className={"ax-syntax--" + token.type}>{token.value}</span>)}</code>
      {copyable ? <button type="button" className="ax-code-copy" onClick={() => void copy()}>{copyState === "copied" ? "已复制" : copyState === "failed" ? "复制失败" : "复制"}</button> : null}
      {copyable ? <span className="ax-sr-only" role="status" aria-live="polite">{copyState === "copied" ? "代码已复制到剪贴板" : copyState === "failed" ? "复制失败，请手动选择代码" : "代码块"}</span> : null}
    </pre>
  );
}
export function CodeBlock({ code, children, language = "", copyable = true, className }: { readonly code?: string | undefined; readonly children?: ReactNode; readonly language?: string | undefined; readonly copyable?: boolean | undefined; readonly className?: string | undefined }) {
  const value = code ?? (typeof children === "string" ? children : "");
  return <SyntaxHighlight code={value} language={language} copyable={copyable} className={className} />;
}
export function InlineCode({ children, className }: { readonly children: ReactNode; readonly className?: string | undefined }) {
  return <code className={cls("ax-md-inline-code", className)}>{children}</code>;
}
export function Math({ value, block = false, label, className }: { readonly value: string; readonly block?: boolean | undefined; readonly label?: string | undefined; readonly className?: string | undefined }) {
  const Tag = block ? "div" : "span";
  return <Tag className={cls("ax-md-math", block && "ax-md-math--block", className)} role="math" aria-label={label ?? value}>{value}</Tag>;
}
export function Table({ headers, rows, align, caption, className }: { readonly headers: readonly string[]; readonly rows: readonly (readonly string[])[]; readonly align?: readonly ("start" | "center" | "end" | undefined)[] | undefined; readonly caption?: string | undefined; readonly className?: string | undefined }) {
  return (
    <div className={cls("ax-md-table-wrap", className)} tabIndex={0}>
      <table className="ax-md-table">
        {caption ? <caption>{caption}</caption> : null}
        <thead><tr>{headers.map((cell, index) => <th key={index} scope="col" style={{ textAlign: align?.[index] }}>{cell}</th>)}</tr></thead>
        <tbody>{rows.map((row, rowIndex) => <tr key={rowIndex}>{row.map((cell, index) => <td key={index} style={{ textAlign: align?.[index] }}>{cell}</td>)}</tr>)}</tbody>
      </table>
    </div>
  );
}
export function Citation({ index, id, title, href, children, className }: { readonly index?: string | number | undefined; readonly id?: string | undefined; readonly title?: string | undefined; readonly href?: string | undefined; readonly children?: ReactNode; readonly className?: string | undefined }) {
  const target = href ? safeHref(href) : undefined;
  const label = children ?? title ?? id ?? index ?? "";
  return target
    ? <a className={cls("ax-md-citation-card", className)} href={target} title={title} rel={/^https?:/i.test(target) ? "noreferrer noopener" : undefined}>{index !== undefined ? <span className="ax-md-citation-index">{index}</span> : null}{label}</a>
    : <span className={cls("ax-md-citation-card", className)}>{index !== undefined ? <span className="ax-md-citation-index">{index}</span> : null}{label}</span>;
}
export function RichContent({ children, className }: { readonly children: ReactNode; readonly className?: string | undefined }) {
  return <div className={cls("ax-md", "ax-md-rich", className)}>{children}</div>;
}

function Inline({ nodes, onLinkClick }: { readonly nodes: readonly InlineNode[]; readonly onLinkClick?: MarkdownLinkHandler | undefined }): ReactNode {
  return nodes.map((node, index) => {
    if (node.type === "text") return <Fragment key={index}>{node.value}</Fragment>;
    if (node.type === "strong") return <strong key={index}><Inline nodes={node.children} onLinkClick={onLinkClick} /></strong>;
    if (node.type === "emphasis") return <em key={index}><Inline nodes={node.children} onLinkClick={onLinkClick} /></em>;
    if (node.type === "delete") return <del key={index}><Inline nodes={node.children} onLinkClick={onLinkClick} /></del>;
    if (node.type === "inlineCode") return <InlineCode key={index}>{node.value}</InlineCode>;
    if (node.type === "break") return <br key={index} />;
    if (node.type === "inlineMath") return <Math key={index} value={node.value} />;
    if (node.type === "citation") return <sup key={index} className="ax-md-citation"><span aria-label={"引用 " + node.id}>{"[" + (node.label ?? node.id) + "]"}</span></sup>;
    return (
      <a key={index} className="ax-md-link" href={node.href} title={node.title} rel={/^https?:/i.test(node.href) ? "noreferrer noopener" : undefined}
        onClick={onLinkClick ? (event) => onLinkClick(node.href, event) : undefined}
      ><Inline nodes={node.children} onLinkClick={onLinkClick} /></a>
    );
  });
}
function Heading({ node, onLinkClick }: { readonly node: Extract<MarkdownNode, { type: "heading" }>; readonly onLinkClick?: MarkdownLinkHandler | undefined }) {
  const content = <Inline nodes={node.children} onLinkClick={onLinkClick} />;
  const common = { id: node.id, className: "ax-md-heading ax-md-heading--" + node.depth };
  if (node.depth === 1) return <h1 {...common}>{content}</h1>;
  if (node.depth === 2) return <h2 {...common}>{content}</h2>;
  if (node.depth === 3) return <h3 {...common}>{content}</h3>;
  if (node.depth === 4) return <h4 {...common}>{content}</h4>;
  if (node.depth === 5) return <h5 {...common}>{content}</h5>;
  return <h6 {...common}>{content}</h6>;
}
function Block({ node, onLinkClick }: { readonly node: MarkdownNode; readonly onLinkClick?: MarkdownLinkHandler | undefined }): ReactNode {
  switch (node.type) {
    case "paragraph": return <p><Inline nodes={node.children} onLinkClick={onLinkClick} /></p>;
    case "heading": return <Heading node={node} onLinkClick={onLinkClick} />;
    case "blockquote": return <blockquote>{node.children.map((child, index) => <Block key={index} node={child} onLinkClick={onLinkClick} />)}</blockquote>;
    case "codeBlock": return <div className="ax-md-code-wrap" data-pending={node.pending || undefined}><div className="ax-md-code-label"><span>{languageLabel(node.language)}</span>{node.pending ? <span role="status">正在接收代码</span> : null}</div><SyntaxHighlight code={node.value} language={node.language} copyable /></div>;
    case "mathBlock": return <Math block value={node.value} />;
    case "thematicBreak": return <hr className="ax-md-divider" />;
    case "list": {
      const ListTag = node.ordered ? "ol" : "ul";
      return <ListTag start={node.ordered && node.start !== 1 ? node.start : undefined}>{node.items.map((item, index) => <li key={index}>{item.map((child, childIndex) => <Block key={childIndex} node={child} onLinkClick={onLinkClick} />)}</li>)}</ListTag>;
    }
    case "table": return (
      <div className="ax-md-table-wrap" tabIndex={0}>
        <table className="ax-md-table"><thead><tr>{node.headers.map((cell, index) => <th key={index} scope="col" style={{ textAlign: node.align[index] }}><Inline nodes={cell} onLinkClick={onLinkClick} /></th>)}</tr></thead>
          <tbody>{node.rows.map((row, rowIndex) => <tr key={rowIndex}>{row.map((cell, index) => <td key={index} style={{ textAlign: node.align[index] }}><Inline nodes={cell} onLinkClick={onLinkClick} /></td>)}</tr>)}</tbody>
        </table>
      </div>
    );
  }
}

/** Safe Markdown body. The caller supplies link handling; raw HTML remains visible text. */
export function Markdown({ source, options, className, onLinkClick }: ViewerProps) {
  const document = useMemo(() => parseMarkdown(source, options ?? {}), [source, options]);
  return <div className={cls("ax-md", className)}>{document.children.map((node, index) => <Block key={index} node={node} onLinkClick={onLinkClick} />)}</div>;
}
/** Reading surface with a generated table of contents and optional document title. */
export function MarkdownViewer({ source, options, className, onLinkClick, title, showToc = true }: ViewerProps & { readonly title?: string | undefined; readonly showToc?: boolean | undefined }) {
  const document = useMemo(() => parseMarkdown(source, options ?? {}), [source, options]);
  const headings = useMemo(() => extractHeadings(document), [document]);
  return (
    <div className={cls("ax-md-viewer", className)}>
      {title ? <header className="ax-md-viewer__header"><h1>{title}</h1></header> : null}
      <div className="ax-md-viewer__layout">
        <article className="ax-md"><Markdown source={source} options={options} onLinkClick={onLinkClick} /></article>
        {showToc && headings.length > 0 ? <nav className="ax-md-toc" aria-label="目录"><strong>目录</strong><ol>{headings.map((heading) => <li key={heading.id} data-depth={heading.depth}><a href={"#" + heading.id}>{heading.text}</a></li>)}</ol></nav> : null}
      </div>
    </div>
  );
}
/** Incremental Markdown rendering. The caller controls arrival; this component only projects source. */
export function StreamingMarkdown({ source, options, className, onLinkClick, busy = false }: ViewerProps & { readonly busy?: boolean | undefined }) {
  return <div className={cls("ax-md-streaming", className)} aria-busy={busy || undefined} aria-live={busy ? "polite" : undefined}><Markdown source={source} options={options} onLinkClick={onLinkClick} />{busy ? <span className="ax-md-streaming__cursor" aria-hidden="true" /> : null}</div>;
}
/** Complete read-only document surface with optional metadata. */
export function DocumentViewer({ source, options, className, onLinkClick, title, meta, showToc = true }: ViewerProps & { readonly title?: string | undefined; readonly meta?: ReactNode; readonly showToc?: boolean | undefined }) {
  return <section className={cls("ax-document-viewer", className)}><header className="ax-document-viewer__header">{title ? <h1>{title}</h1> : null}{meta ? <div className="ax-document-viewer__meta">{meta}</div> : null}</header><MarkdownViewer source={source} options={options} onLinkClick={onLinkClick} showToc={showToc} /></section>;
}
