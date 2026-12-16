/**
 * @file core.ts
 * @author zhaoxiaowei
 * @date 2026/12/16
 * @responsibility Parse Markdown into a safe AST and tokenize code without executing HTML.
 */
export interface MarkdownOptions { readonly allowLinks?: boolean; readonly allowMath?: boolean; readonly hardBreaks?: boolean; }
export const markdownDefaults = Object.freeze({ allowLinks: true, allowMath: true, hardBreaks: false });
export interface MarkdownText { readonly type: "text"; readonly value: string; }
export interface MarkdownStrong { readonly type: "strong"; readonly children: readonly InlineNode[]; }
export interface MarkdownEmphasis { readonly type: "emphasis"; readonly children: readonly InlineNode[]; }
export interface MarkdownDelete { readonly type: "delete"; readonly children: readonly InlineNode[]; }
export interface MarkdownInlineCode { readonly type: "inlineCode"; readonly value: string; }
export interface MarkdownLink { readonly type: "link"; readonly href: string; readonly title?: string; readonly children: readonly InlineNode[]; }
export interface MarkdownBreak { readonly type: "break"; }
export interface MarkdownCitation { readonly type: "citation"; readonly id: string; readonly label?: string; }
export interface MarkdownInlineMath { readonly type: "inlineMath"; readonly value: string; }
export type InlineNode = MarkdownText | MarkdownStrong | MarkdownEmphasis | MarkdownDelete | MarkdownInlineCode | MarkdownLink | MarkdownBreak | MarkdownCitation | MarkdownInlineMath;
export interface MarkdownParagraph { readonly type: "paragraph"; readonly children: readonly InlineNode[]; }
export interface MarkdownHeading { readonly type: "heading"; readonly depth: 1 | 2 | 3 | 4 | 5 | 6; readonly id: string; readonly children: readonly InlineNode[]; }
export interface MarkdownBlockquote { readonly type: "blockquote"; readonly children: readonly MarkdownNode[]; }
export interface MarkdownCodeBlock { readonly type: "codeBlock"; readonly language?: string; readonly value: string; readonly pending: boolean; }
export interface MarkdownList { readonly type: "list"; readonly ordered: boolean; readonly start: number; readonly items: readonly (readonly MarkdownNode[])[]; }
export interface MarkdownTable { readonly type: "table"; readonly headers: readonly (readonly InlineNode[])[]; readonly rows: readonly (readonly (readonly InlineNode[])[])[]; readonly align: readonly ("start" | "center" | "end" | undefined)[]; }
export interface MarkdownThematicBreak { readonly type: "thematicBreak"; }
export interface MarkdownMathBlock { readonly type: "mathBlock"; readonly value: string; readonly pending: boolean; }
export type MarkdownNode = MarkdownParagraph | MarkdownHeading | MarkdownBlockquote | MarkdownCodeBlock | MarkdownList | MarkdownTable | MarkdownThematicBreak | MarkdownMathBlock;
export interface MarkdownDocument { readonly type: "root"; readonly children: readonly MarkdownNode[]; }
export interface MarkdownHeadingItem { readonly id: string; readonly depth: number; readonly text: string; }
export interface SyntaxToken { readonly type: "plain" | "comment" | "string" | "number" | "keyword" | "punct"; readonly value: string; }
interface ParseState { readonly slugs: Map<string, number>; readonly options: Required<MarkdownOptions>; }
const tick = String.fromCharCode(96);
const cjk = /[\u2e80-\u9fff\uf900-\ufaff\uff00-\uffef]/u;
const escaped = new Set(["\\", tick, "*", "_", "{", "}", "[", "]", "(", ")", "#", "+", "-", ".", "!", "~", "|", "$", "<", ">"]);
const dangerous = /^\s*(?:javascript|vbscript|data|file):/i;
/** Network, mail, fragment and relative links are allowed; executable schemes are rejected. */
export function safeHref(value: string): string | undefined {
  const raw = value.trim(); if (!raw || [...raw].some((char) => { const code = char.charCodeAt(0); return code < 32 || code === 127; }) || dangerous.test(raw)) return undefined;
  if (raw.startsWith("#") || raw.startsWith("/") || raw.startsWith("./") || raw.startsWith("../")) return raw;
  try { return ["http:", "https:", "mailto:"].includes(new URL(raw).protocol) ? raw : undefined; } catch { return undefined; }
}
function esc(value: string): string { return value.replace(/[.*+?^^{}$()|[\]\\]/g, "\\$&"); }
/** Unicode-friendly heading slug with deterministic duplicate suffixes. */
export function headingSlug(text: string, state: { slugs: Map<string, number> } = { slugs: new Map() }): string {
  const base = text.trim().toLowerCase().replace(/<[^>]*>/g, "").replace(/[^\p{L}\p{N}\s-]/gu, "").replace(/\s+/g, "-") || "section";
  const count = (state.slugs.get(base) ?? 0) + 1; state.slugs.set(base, count); return count === 1 ? base : base + "-" + count;
}
function text(items: InlineNode[], value: string): void {
  if (!value) return; const last = items.at(-1);
  if (last?.type === "text") items[items.length - 1] = { type: "text", value: last.value + value }; else items.push({ type: "text", value });
}
function bracket(raw: string, start: number, open: string, close: string): number {
  let depth = 0;
  for (let i = start; i < raw.length; i += 1) {
    if (raw[i] === "\\") { i += 1; continue; }
    if (raw[i] === open) depth += 1; else if (raw[i] === close && --depth === 0) return i;
  }
  return -1;
}
function destination(raw: string): { href: string; title?: string } | undefined {
  const source = raw.trim(); let hrefText = "", rest = "";
  if (source.startsWith("<")) { const end = source.indexOf(">"); if (end < 0) return undefined; hrefText = source.slice(1, end); rest = source.slice(end + 1).trim(); }
  else { const m = source.match(/^(\S+?)(?:\s+|$)([\s\S]*)$/); if (!m) return undefined; hrefText = m[1] ?? ""; rest = (m[2] ?? "").trim(); }
  const href = safeHref(hrefText); if (!href) return undefined;
  if (!rest) return { href }; const t = rest.match(/^(?:"([^"]*)"|'([^']*)'|\(([^)]*)\))$/);
  return t ? { href, title: t[1] ?? t[2] ?? t[3] ?? "" } : undefined;
}
function inline(raw: string, state: ParseState): InlineNode[] {
  const out: InlineNode[] = [], specials = "*_~[" + tick + "$<\\\n"; let i = 0;
  while (i < raw.length) {
    const c = raw[i] ?? "";
    if (c === "\\") { const n = raw[i + 1]; if (n && escaped.has(n)) { text(out, n); i += 2; continue; } if (n === "\n") { out.push({ type: "break" }); i += 2; continue; } text(out, "\\"); i += 1; continue; }
    if (c === tick) {
      let n = 1; while (raw[i + n] === tick) n += 1; const mark = tick.repeat(n), end = raw.indexOf(mark, i + n);
      if (end >= 0) { let v = raw.slice(i + n, end).replace(/\n/g, " "); if (v.startsWith(" ") && v.endsWith(" ") && v.trim()) v = v.slice(1, -1); out.push({ type: "inlineCode", value: v }); i = end + n; }
      else { text(out, mark); i += n; }
      continue;
    }
    if (c === "$" && state.options.allowMath) {
      const mark = raw[i + 1] === "$" ? "$$" : "$", end = raw.indexOf(mark, i + mark.length), v = end > i + mark.length ? raw.slice(i + mark.length, end) : "";
      if (end > i + mark.length && v.trim() && !/^\d+(?:[.,]\d+)?$/.test(v.trim()) && !/\n/.test(v)) { out.push({ type: "inlineMath", value: v.trim() }); i = end + mark.length; continue; }
      text(out, c); i += 1; continue;
    }
    if (c === "[" && raw[i + 1] === "@") {
      const cit = raw.slice(i).match(/^\[@([A-Za-z0-9_.-]+)(?:\s+([^\]\n]+))?\]/);
      if (cit) { const id = cit[1] ?? "", label = cit[2]?.trim(); out.push(label ? { type: "citation", id, label } : { type: "citation", id }); i += cit[0].length; continue; }
    }
    if (c === "[" && state.options.allowLinks) {
      const labelEnd = bracket(raw, i, "[", "]");
      if (labelEnd > i && raw[labelEnd + 1] === "(") {
        const targetEnd = bracket(raw, labelEnd + 1, "(", ")");
        if (targetEnd > labelEnd) { const children = inline(raw.slice(i + 1, labelEnd), state), target = destination(raw.slice(labelEnd + 2, targetEnd)); if (target) out.push({ type: "link", ...target, children }); else out.push(...children); i = targetEnd + 1; continue; }
      }
    }
    if (c === "<" && state.options.allowLinks) {
      const auto = raw.slice(i).match(/^<((?:https?:\/\/|mailto:)[^>\s]+)>/i), href = auto?.[1] ? safeHref(auto[1]) : undefined;
      if (auto && href) { out.push({ type: "link", href, children: [{ type: "text", value: auto[1] ?? href }] }); i += auto[0].length; continue; }
    }
    const pairs = [["**", "strong"], ["__", "strong"], ["~~", "delete"], ["*", "emphasis"], ["_", "emphasis"]] as const; let done = false;
    for (const [mark, kind] of pairs) {
      if (!raw.startsWith(mark, i) || (mark === "_" && /[\p{L}\p{N}]/u.test(raw[i - 1] ?? ""))) continue;
      const start = i + mark.length, end = raw.indexOf(mark, start);
      if (end <= start || (mark === "_" && /[\p{L}\p{N}]/u.test(raw[end + mark.length] ?? ""))) continue;
      const children = inline(raw.slice(start, end), state); if (!children.length) continue;
      out.push(kind === "strong" ? { type: "strong", children } : kind === "delete" ? { type: "delete", children } : { type: "emphasis", children }); i = end + mark.length; done = true; break;
    }
    if (done) continue;
    if (c === "\n") {
      const prev = raw[i - 1] === "\r" ? raw[i - 2] : raw[i - 1];
      if (state.options.hardBreaks || prev === " ") { const last = out.at(-1); if (last?.type === "text") { const t = last.value.replace(/[ \t]+$/, ""); if (t) out[out.length - 1] = { type: "text", value: t }; else out.pop(); } out.push({ type: "break" }); }
      else { let l = i - 1, r = i + 1; while (l >= 0 && /[ \t]/.test(raw[l] ?? "")) l -= 1; while (r < raw.length && /[ \t]/.test(raw[r] ?? "")) r += 1; text(out, cjk.test(raw[l] ?? "") || cjk.test(raw[r] ?? "") ? "" : " "); }
      i += 1; continue;
    }
    if (specials.includes(c)) { text(out, c); i += 1; continue; }
    let end = i + 1; while (end < raw.length && !specials.includes(raw[end] ?? "")) end += 1; text(out, raw.slice(i, end)); i = end;
  }
  return out;
}
function splitRow(line: string): string[] {
  let value = line.trim(); if (value.startsWith("|")) value = value.slice(1); if (value.endsWith("|") && !value.endsWith("\\|")) value = value.slice(0, -1);
  const cells: string[] = []; let current = "", code = false;
  for (let i = 0; i < value.length; i += 1) { const c = value[i] ?? ""; if (c === "\\" && value[i + 1] === "|") { current += "|"; i += 1; continue; } if (c === tick) code = !code; if (c === "|" && !code) { cells.push(current.trim()); current = ""; } else current += c; }
  cells.push(current.trim()); return cells;
}
function delimiterRow(line: string): boolean { const cells = splitRow(line); return cells.length > 0 && cells.every((cell) => /^:?-{3,}:?$/.test(cell)); }
function fenceAt(line: string): { marker: string; language?: string } | undefined {
  const m = line.match(new RegExp("^ {0,3}(" + tick + "{3,}|~{3,})[ \\t]*([^\\s" + tick + "]*)")); if (!m?.[1]) return undefined;
  const language = m[2]?.replace(/[^A-Za-z0-9_+#.-]/g, ""); return language ? { marker: m[1], language } : { marker: m[1] };
}
function blockStart(lines: readonly string[], i: number): boolean {
  const line = lines[i] ?? "";
  return !!fenceAt(line) || /^ {0,3}#{1,6}(?:\s|$)/.test(line) || /^ {0,3}>/.test(line) || /^ {0,3}(?:[-+*]|\d{1,9}[.)])\s+/.test(line)
    || /^ {0,3}(?:(?:\*\s*){3,}|(?:-\s*){3,}|(?:_\s*){3,})$/.test(line) || line.trim() === "$$" || (line.includes("|") && i + 1 < lines.length && delimiterRow(lines[i + 1] ?? ""));
}
function blocks(lines: readonly string[], state: ParseState): MarkdownNode[] {
  const nodes: MarkdownNode[] = []; let i = 0;
  while (i < lines.length) {
    const line = lines[i] ?? ""; if (!line.trim()) { i += 1; continue; }
    const fence = fenceAt(line);
    if (fence) {
      const code: string[] = [], char = fence.marker[0] ?? tick, closing = new RegExp("^ {0,3}" + esc(char) + "{" + fence.marker.length + ",}[ " + esc(tick) + "~]*$");
      i += 1; let closed = false; while (i < lines.length) { if (closing.test(lines[i] ?? "")) { closed = true; i += 1; break; } code.push(lines[i] ?? ""); i += 1; }
      nodes.push({ type: "codeBlock", ...(fence.language ? { language: fence.language } : {}), value: code.join("\n"), pending: !closed }); continue;
    }
    if (state.options.allowMath && line.trim() === "$$") {
      const body: string[] = []; i += 1; let closed = false; while (i < lines.length) { if ((lines[i] ?? "").trim() === "$$") { closed = true; i += 1; break; } body.push(lines[i] ?? ""); i += 1; }
      nodes.push({ type: "mathBlock", value: body.join("\n"), pending: !closed }); continue;
    }
    const h = line.match(/^ {0,3}(#{1,6})(?:[ \t]+(.*?))?[ \t]*$/);
    if (h?.[1]) { const children = inline((h[2] ?? "").replace(/[ \t]+#+[ \t]*$/, ""), state); nodes.push({ type: "heading", depth: Math.min(6, h[1].length) as 1 | 2 | 3 | 4 | 5 | 6, id: headingSlug(inlineText(children), state), children }); i += 1; continue; }
    if (/^ {0,3}(?:(?:\*\s*){3,}|(?:-\s*){3,}|(?:_\s*){3,})$/.test(line)) { nodes.push({ type: "thematicBreak" }); i += 1; continue; }
    if (/^ {0,3}>/.test(line)) { const quoted: string[] = []; while (i < lines.length && /^ {0,3}>/.test(lines[i] ?? "")) { quoted.push((lines[i] ?? "").replace(/^ {0,3}> ?/, "")); i += 1; } nodes.push({ type: "blockquote", children: blocks(quoted, state) }); continue; }
    if (line.includes("|") && i + 1 < lines.length && delimiterRow(lines[i + 1] ?? "")) {
      const headers = splitRow(line), align = splitRow(lines[i + 1] ?? "").map((cell) => cell.startsWith(":") && cell.endsWith(":") ? "center" as const : cell.endsWith(":") ? "end" as const : cell.startsWith(":") ? "start" as const : undefined), rows: (readonly InlineNode[])[][] = []; i += 2;
      while (i < lines.length && (lines[i] ?? "").includes("|") && (lines[i] ?? "").trim()) { const cells = splitRow(lines[i] ?? ""); rows.push(headers.map((_, col) => inline(cells[col] ?? "", state))); i += 1; }
      nodes.push({ type: "table", headers: headers.map((cell) => inline(cell, state)), rows, align }); continue;
    }
    const u = line.match(/^ {0,3}[-+*]\s+(.*)$/), o = line.match(/^ {0,3}(\d{1,9})[.)]\s+(.*)$/);
    if (u || o) {
      const ordered = !!o, start = Number(o?.[1] ?? 1), items: (readonly MarkdownNode[])[] = [], pattern = ordered ? /^ {0,3}\d{1,9}[.)]\s+(.*)$/ : /^ {0,3}[-+*]\s+(.*)$/; let item: string[] = [];
      const flush = () => { if (item.length) items.push(blocks(item, state)); item = []; };
      while (i < lines.length) {
        const current = lines[i] ?? "", match = current.match(pattern);
        if (match) { flush(); item.push(match[1] ?? ""); i += 1; continue; }
        if (!current.trim()) { const next = lines[i + 1] ?? ""; if (pattern.test(next) || /^ {2,}\S/.test(next)) { i += 1; continue; } break; }
        if (/^\s{2,}\S/.test(current)) { item.push(current.replace(/^ {1,4}/, "")); i += 1; continue; } break;
      }
      flush(); nodes.push({ type: "list", ordered, start, items }); continue;
    }
    const para = [line]; i += 1; while (i < lines.length && (lines[i] ?? "").trim() && !blockStart(lines, i)) { para.push(lines[i] ?? ""); i += 1; }
    nodes.push({ type: "paragraph", children: inline(para.join("\n"), state) });
  }
  return nodes;
}
/** Convert Markdown to a safe AST. Raw HTML is retained as text and never interpreted. */
export function parseMarkdown(source: string, options: MarkdownOptions = {}): MarkdownDocument {
  return { type: "root", children: blocks(String(source ?? "").replace(/\r\n?/g, "\n").split("\n"), { slugs: new Map(), options: { ...markdownDefaults, ...options } }) };
}
function inlineText(nodes: readonly InlineNode[]): string {
  return nodes.map((node) => node.type === "text" || node.type === "inlineCode" || node.type === "inlineMath" ? node.value : node.type === "break" ? " " : node.type === "citation" ? "@" + node.id : inlineText(node.children)).join("");
}
/** Flatten AST content into readable text for labels, search and screen readers. */
export function plainText(node: MarkdownNode | MarkdownDocument): string {
  if (node.type === "paragraph" || node.type === "heading") return inlineText(node.children);
  if (node.type === "blockquote") return node.children.map(plainText).join("\n");
  if (node.type === "codeBlock" || node.type === "mathBlock") return node.value;
  if (node.type === "list") return node.items.map((item) => item.map(plainText).join(" ")).join("\n");
  if (node.type === "table") return [node.headers, ...node.rows].map((row) => row.map(inlineText).join(" | ")).join("\n");
  if (node.type === "thematicBreak") return "";
  return node.children.map(plainText).join("\n\n");
}
/** Collect headings in document order for a table of contents. */
export function extractHeadings(document: MarkdownDocument): MarkdownHeadingItem[] {
  const out: MarkdownHeadingItem[] = [];
  const walk = (nodes: readonly MarkdownNode[]) => { for (const n of nodes) { if (n.type === "heading") out.push({ id: n.id, depth: n.depth, text: inlineText(n.children) }); else if (n.type === "blockquote") walk(n.children); else if (n.type === "list") for (const item of n.items) walk(item); } };
  walk(document.children); return out;
}
/** Safe tokenization for code display. Output values are plain text and never HTML. */
export function highlightCode(code: string, language = ""): SyntaxToken[] {
  if (!code) return []; const lang = language.toLowerCase(), hash = ["python", "py", "bash", "sh", "shell", "yaml", "yml", "toml"].includes(lang);
  const words: Record<string, string[]> = {
    js: ["async", "await", "break", "case", "catch", "class", "const", "continue", "default", "delete", "do", "else", "export", "extends", "false", "finally", "for", "from", "function", "if", "import", "in", "instanceof", "let", "new", "null", "of", "return", "static", "super", "switch", "this", "throw", "true", "try", "typeof", "var", "void", "while", "yield"],
    py: ["and", "as", "assert", "async", "await", "break", "class", "continue", "def", "del", "elif", "else", "except", "False", "finally", "for", "from", "global", "if", "import", "in", "is", "lambda", "None", "nonlocal", "not", "or", "pass", "raise", "return", "True", "try", "while", "with", "yield"],
    css: ["important", "from", "to", "and", "not", "only", "screen", "print", "var"], sh: ["case", "do", "done", "elif", "else", "esac", "export", "fi", "for", "function", "if", "in", "then", "until", "while"],
  };
  const family = ["tsx", "ts", "jsx", "js", "mjs", "typescript", "javascript", "json"].includes(lang) ? "js" : ["py", "python"].includes(lang) ? "py" : ["sh", "bash", "shell", "zsh"].includes(lang) ? "sh" : lang === "css" || lang === "scss" ? "css" : "";
  const list = words[family] ?? [], comment = hash ? "#[^\\n]*" : "\\/\\/[^\\n]*|\\/\\*[\\s\\S]*?(?:\\*\\/|$)";
  const quote = "\"(?:\\\\.|[^\"\\\\\\n])*(?:\"|$)|'(?:\\\\.|[^'\\\\\\n])*(?:'|$)|" + tick + "(?:\\\\.|[^" + tick + "\\\\])*(?:" + tick + "|$)";
  const regex = new RegExp("(?<comment>" + comment + ")|(?<string>" + quote + ")|(?<number>\\b(?:0x[\\da-f]+|\\d+(?:\\.\\d+)?)\\b)|(?<keyword>" + (list.length ? "\\b(?:" + list.map(esc).join("|") + ")\\b" : "(?!)") + ")|(?<punct>[{}()\\[\\];,.:])", "gi");
  const out: SyntaxToken[] = []; let cursor = 0;
  for (const m of code.matchAll(regex)) { const at = m.index ?? 0; if (at > cursor) out.push({ type: "plain", value: code.slice(cursor, at) }); const g = m.groups ?? {}; const type = g.comment ? "comment" : g.string ? "string" : g.number ? "number" : g.keyword ? "keyword" : "punct"; out.push({ type, value: m[0] }); cursor = at + m[0].length; }
  if (cursor < code.length) out.push({ type: "plain", value: code.slice(cursor) }); return out;
}
export function languageLabel(language?: string): string {
  if (!language) return "text"; const names: Record<string, string> = { ts: "TypeScript", tsx: "TSX", js: "JavaScript", jsx: "JSX", py: "Python", sh: "Shell", bash: "Bash", json: "JSON", css: "CSS", html: "HTML", md: "Markdown" };
  return names[language.toLowerCase()] ?? language;
}
