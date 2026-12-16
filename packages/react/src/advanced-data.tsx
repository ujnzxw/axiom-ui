/**
 * @file advanced-data.tsx
 * @author zhaoxiaowei
 * @date 2026/12/16
 * @responsibility 提供日期区间、层级选择、虚拟数据网格与受控富文本编辑的 React 行为实现。
 */
import { useEffect, useMemo, useRef, useState, type ClipboardEvent as ReactClipboardEvent, type CSSProperties, type KeyboardEvent as ReactKeyboardEvent, type ReactNode } from "react";
import { Icon, IconButton } from "./basics.js";
import { cx } from "./utils.js";

export interface DateRange { start: string; end: string; }
export interface DateRangePickerProps { value?: DateRange; defaultValue?: DateRange; onChange?: (value: DateRange) => void; min?: string; max?: string; disabledDates?: readonly string[]; label?: string; className?: string; }
const EMPTY_RANGE: DateRange = { start: "", end: "" };
const pad = (value: number) => String(value).padStart(2, "0");
const dateKey = (date: Date) => date.getFullYear() + "-" + pad(date.getMonth() + 1) + "-" + pad(date.getDate());
const parseDate = (value: string | undefined) => { const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value ?? ""); return match ? new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3])) : null; };
const dayCells = (year: number, month: number) => { const first = new Date(year, month, 1).getDay(); const days = new Date(year, month + 1, 0).getDate(); return [...Array.from({ length: first }, () => null), ...Array.from({ length: days }, (_, index) => new Date(year, month, index + 1))]; };

/** 日期按本地日历日保存为 YYYY-MM-DD，不引入时区偏移；区间结束日小于起始日时重新开始选择。 */
export function DateRangePicker({ value, defaultValue = EMPTY_RANGE, onChange, min, max, disabledDates = [], label = "选择日期范围", className }: DateRangePickerProps) {
  const [inner, setInner] = useState(defaultValue); const [open, setOpen] = useState(false); const range = value ?? inner;
  const seed = parseDate(range.start) ?? new Date(); const [view, setView] = useState({ year: seed.getFullYear(), month: seed.getMonth() });
  const root = useRef<HTMLDivElement>(null); const trigger = useRef<HTMLButtonElement>(null); const blocked = useMemo(() => new Set(disabledDates), [disabledDates]);
  const commit = (next: DateRange, close = false) => { if (value === undefined) setInner(next); onChange?.(next); if (close) { setOpen(false); window.setTimeout(() => trigger.current?.focus(), 0); } };
  useEffect(() => { if (!open) return; const outside = (event: MouseEvent) => { if (event.target && !root.current?.contains(event.target as Node)) setOpen(false); }; document.addEventListener("mousedown", outside); return () => document.removeEventListener("mousedown", outside); }, [open]);
  const disabled = (date: Date) => { const key = dateKey(date); return Boolean((min && key < min) || (max && key > max) || blocked.has(key)); };
  const select = (date: Date) => { const key = dateKey(date); if (!range.start || range.end || key < range.start) commit({ start: key, end: "" }); else commit({ start: range.start, end: key }, true); };
  const shiftMonth = (delta: number) => setView((current) => { const next = new Date(current.year, current.month + delta, 1); return { year: next.getFullYear(), month: next.getMonth() }; });
  const onCalendarKey = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    if (event.key === "Escape") { event.preventDefault(); setOpen(false); trigger.current?.focus(); return; }
    const direction = event.key === "ArrowRight" ? 1 : event.key === "ArrowLeft" ? -1 : event.key === "ArrowDown" ? 7 : event.key === "ArrowUp" ? -7 : 0;
    if (!direction) return; event.preventDefault(); const buttons = [...event.currentTarget.querySelectorAll<HTMLButtonElement>(".ax-date-picker__day:not([disabled])")]; const index = buttons.indexOf(document.activeElement as HTMLButtonElement); buttons[Math.max(0, Math.min(buttons.length - 1, index + direction))]?.focus();
  };
  const cells = dayCells(view.year, view.month); const heading = view.year + " 年 " + (view.month + 1) + " 月";
  const summary = range.start ? range.start + (range.end ? " 至 " + range.end : " 起") : "选择开始与结束日期";
  return (
    <div ref={root} className={cx("ax-date-picker", className)}>
      <div className="ax-date-picker__control">
        <button ref={trigger} type="button" className="ax-input ax-date-picker__trigger" aria-label={label} aria-haspopup="dialog" aria-expanded={open} onClick={() => setOpen(!open)}><Icon name="table" size={16} /><span>{summary}</span></button>
        {range.start ? <IconButton icon="x" label="清空日期范围" size="sm" variant="ghost" onClick={() => commit(EMPTY_RANGE)} /> : null}
      </div>
      {open ? <div className="ax-date-picker__panel" role="dialog" aria-label={label} onKeyDown={onCalendarKey}>
        <div className="ax-date-picker__head"><IconButton icon="chevron-left" label="上个月" size="sm" variant="ghost" onClick={() => shiftMonth(-1)} /><strong aria-live="polite">{heading}</strong><IconButton icon="chevron-right" label="下个月" size="sm" variant="ghost" onClick={() => shiftMonth(1)} /></div>
        <div className="ax-date-picker__week" aria-hidden="true">{["日","一","二","三","四","五","六"].map((day) => <span key={day}>{day}</span>)}</div>
        <div className="ax-date-picker__grid">{cells.map((date, index) => date ? (() => { const key = dateKey(date); const unavailable = disabled(date); const selected = key === range.start || key === range.end; const inRange = Boolean(range.start && range.end && key > range.start && key < range.end); return <button key={key} type="button" className="ax-date-picker__day" disabled={unavailable} aria-label={key} aria-pressed={selected} data-selected={selected || undefined} data-in-range={inRange || undefined} onClick={() => select(date)}>{date.getDate()}</button>; })() : <span key={"blank-" + index} className="ax-date-picker__blank" aria-hidden="true" />)}</div>
      </div> : null}
    </div>
  );
}

export interface TreeNode { id: string; label: string; children?: readonly TreeNode[]; disabled?: boolean; }
export interface TreeSelectProps { nodes: readonly TreeNode[]; value?: string | null; defaultValue?: string | null; onChange?: (value: string | null, node?: TreeNode) => void; placeholder?: string; label?: string; searchable?: boolean; clearable?: boolean; defaultExpanded?: readonly string[]; className?: string; }
interface FlatNode { node: TreeNode; depth: number; hasChildren: boolean; }
const allBranchIds = (nodes: readonly TreeNode[]): string[] => nodes.flatMap((node) => node.children?.length ? [node.id, ...allBranchIds(node.children)] : []);
const findTreeNode = (nodes: readonly TreeNode[], id: string | null | undefined): TreeNode | undefined => { for (const node of nodes) { if (node.id === id) return node; const nested = findTreeNode(node.children ?? [], id); if (nested) return nested; } return undefined; };
const filterTree = (nodes: readonly TreeNode[], query: string): TreeNode[] => { const needle = query.trim().toLowerCase(); if (!needle) return [...nodes]; return nodes.flatMap((node) => { if (node.label.toLowerCase().includes(needle) || node.id.toLowerCase().includes(needle)) return [node]; const children = filterTree(node.children ?? [], query); return children.length ? [{ ...node, children }] : []; }); };
const flattenTree = (nodes: readonly TreeNode[], expanded: ReadonlySet<string>, depth = 0): FlatNode[] => nodes.flatMap((node) => { const hasChildren = Boolean(node.children?.length); const item: FlatNode = { node, depth, hasChildren }; return expanded.has(node.id) && hasChildren ? [item, ...flattenTree(node.children!, expanded, depth + 1)] : [item]; });

/** 树选择保留层级与祖先关系；搜索只过滤显示，不改变真实节点树与受控值。 */
export function TreeSelect({ nodes, value, defaultValue = null, onChange, placeholder = "选择节点", label = "树形选择", searchable = true, clearable = true, defaultExpanded, className }: TreeSelectProps) {
  const [inner, setInner] = useState<string | null>(defaultValue); const current = value !== undefined ? value : inner; const selected = findTreeNode(nodes, current);
  const [open, setOpen] = useState(false); const [query, setQuery] = useState(""); const [expanded, setExpanded] = useState<Set<string>>(() => new Set(defaultExpanded ?? allBranchIds(nodes)));
  const [active, setActive] = useState<string | null>(current); const root = useRef<HTMLDivElement>(null); const trigger = useRef<HTMLButtonElement>(null); const tree = useRef<HTMLDivElement>(null); const searchInput = useRef<HTMLInputElement>(null);
  const filtered = useMemo(() => filterTree(nodes, query), [nodes, query]); const searching = Boolean(query.trim()); const visibleExpanded = useMemo(() => searching ? new Set(allBranchIds(filtered)) : expanded, [searching, filtered, expanded]); const flat = useMemo(() => flattenTree(filtered, visibleExpanded), [filtered, visibleExpanded]);
  useEffect(() => { if (!open) return; const outside = (event: MouseEvent) => { if (event.target && !root.current?.contains(event.target as Node)) setOpen(false); }; document.addEventListener("mousedown", outside); return () => document.removeEventListener("mousedown", outside); }, [open]);
  useEffect(() => { if (open) { setActive(current ?? flat.find((item) => !item.node.disabled)?.node.id ?? null); if (searchable) window.setTimeout(() => searchInput.current?.focus(), 0); } }, [open]);
  const close = (restore = true) => { setOpen(false); setQuery(""); if (restore) window.setTimeout(() => trigger.current?.focus(), 0); };
  const choose = (node: TreeNode) => { if (node.disabled) return; if (value === undefined) setInner(node.id); onChange?.(node.id, node); close(); };
  const toggle = (id: string) => setExpanded((currentSet) => { const next = new Set(currentSet); if (next.has(id)) next.delete(id); else next.add(id); return next; });
  const focusItem = (id: string | null) => { if (!id) return; setActive(id); window.setTimeout(() => tree.current?.querySelector<HTMLButtonElement>('[data-node-id="' + id + '"]')?.focus(), 0); };
  const onTreeKey = (event: ReactKeyboardEvent<HTMLElement>, item: FlatNode) => {
    const enabled = flat.filter((entry) => !entry.node.disabled); const index = enabled.findIndex((entry) => entry.node.id === item.node.id);
    if (event.key === "Escape") { event.preventDefault(); close(); }
    else if (event.key === "ArrowDown" || event.key === "ArrowUp") { event.preventDefault(); const next = event.key === "ArrowDown" ? Math.min(enabled.length - 1, index + 1) : Math.max(0, index - 1); focusItem(enabled[next]?.node.id ?? null); }
    else if (event.key === "Home" || event.key === "End") { event.preventDefault(); focusItem((event.key === "Home" ? enabled[0] : enabled.at(-1))?.node.id ?? null); }
    else if (event.key === "ArrowRight" && item.hasChildren) { event.preventDefault(); if (!visibleExpanded.has(item.node.id)) toggle(item.node.id); else focusItem(item.node.children?.[0]?.id ?? null); }
    else if (event.key === "ArrowLeft") { event.preventDefault(); if (item.hasChildren && visibleExpanded.has(item.node.id)) toggle(item.node.id); }
    else if (event.key === "Enter" || event.key === " ") { event.preventDefault(); choose(item.node); }
  };
  return (
    <div ref={root} className={cx("ax-tree-select", className)}>
      <div className="ax-tree-select__control">
        <button ref={trigger} type="button" className="ax-input ax-tree-select__trigger" aria-label={label} aria-haspopup="tree" aria-expanded={open} onClick={() => setOpen(!open)}><span className={selected ? undefined : "ax-text-muted"}>{selected?.label ?? placeholder}</span><Icon name="chevron-down" size={16} /></button>
        {clearable && current !== null ? <IconButton icon="x" label="清空选择" size="sm" variant="ghost" onClick={() => { if (value === undefined) setInner(null); onChange?.(null); }} /> : null}
      </div>
      {open ? <div className="ax-tree-select__panel">
        {searchable ? <div className="ax-tree-select__search"><Icon name="search" size={15} /><input ref={searchInput} type="search" aria-label="筛选树节点" placeholder="筛选节点" value={query} onChange={(event) => setQuery(event.target.value)} /></div> : null}
        {flat.length ? <div ref={tree} role="tree" aria-label={label} className="ax-tree-select__tree" onKeyDown={(event) => { if (event.key === "Escape") { event.preventDefault(); close(); } }}>{flat.map((item) => <div key={item.node.id} role="none" className="ax-tree-select__row" data-depth={item.depth} data-active={active === item.node.id || undefined} style={{ "--depth": item.depth } as CSSProperties}>
          {item.hasChildren ? <button type="button" className="ax-tree-select__toggle" aria-label={(visibleExpanded.has(item.node.id) ? "折叠 " : "展开 ") + item.node.label} onClick={() => { toggle(item.node.id); setActive(item.node.id); }}><Icon name={visibleExpanded.has(item.node.id) ? "chevron-down" : "chevron-right"} size={14} /></button> : <span className="ax-tree-select__spacer" aria-hidden="true" />}
          <button type="button" role="treeitem" className="ax-tree-select__item" data-node-id={item.node.id} aria-level={item.depth + 1} aria-expanded={item.hasChildren ? visibleExpanded.has(item.node.id) : undefined} aria-selected={item.node.id === current} aria-disabled={item.node.disabled || undefined} tabIndex={active === item.node.id ? 0 : -1} onFocus={() => setActive(item.node.id)} onKeyDown={(event) => onTreeKey(event, item)} onClick={() => choose(item.node)}><span>{item.node.label}</span>{item.node.id === current ? <Icon name="check" size={15} /> : null}</button>
        </div>)}</div> : <div className="ax-tree-select__empty" role="status">没有匹配的节点</div>}
      </div> : null}
    </div>
  );
}

export interface VirtualColumn<T> { key: string; header: ReactNode; width?: number; cell?: (row: T, index: number) => ReactNode; }
export interface VirtualDataGridProps<T> { rows: readonly T[]; columns: readonly VirtualColumn<T>[]; rowHeight?: number; height?: number; overscan?: number; rowKey: (row: T, index: number) => string; label?: string; selectedKey?: string; onSelect?: (key: string, row: T, index: number) => void; emptyText?: string; className?: string; }

/** 仅渲染可视窗口与 overscan 行；数据总高度由行数乘固定行高得到，保持滚动条真实比例。 */
export function VirtualDataGrid<T>({ rows, columns, rowHeight = 38, height = 320, overscan = 4, rowKey, label = "数据网格", selectedKey, onSelect, emptyText = "暂无数据", className }: VirtualDataGridProps<T>) {
  const [scrollTop, setScrollTop] = useState(0); const [innerSelected, setInnerSelected] = useState<string | null>(null); const viewport = useRef<HTMLDivElement>(null);
  const selected = selectedKey !== undefined ? selectedKey : innerSelected; const activeIndex = Math.max(0, rows.findIndex((row, index) => rowKey(row, index) === selected));
  const start = Math.max(0, Math.floor(scrollTop / rowHeight) - overscan); const count = Math.ceil(height / rowHeight) + overscan * 2; const end = Math.min(rows.length, start + count); const rendered = rows.slice(start, end);
  const template = columns.map((column) => column.width ? column.width + "px" : "minmax(0, 1fr)").join(" ");
  const selectIndex = (index: number, focus = false) => { const row = rows[index]; if (!row) return; const key = rowKey(row, index); if (selectedKey === undefined) setInnerSelected(key); onSelect?.(key, row, index); const top = index * rowHeight; const node = viewport.current; if (node && (top < node.scrollTop || top + rowHeight > node.scrollTop + height)) node.scrollTop = Math.max(0, top - rowHeight); if (focus) window.setTimeout(() => viewport.current?.querySelector<HTMLElement>('[data-row="' + index + '"]')?.focus(), 0); };
  const onKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>, index: number) => { const next = event.key === "ArrowDown" ? Math.min(rows.length - 1, index + 1) : event.key === "ArrowUp" ? Math.max(0, index - 1) : event.key === "Home" ? 0 : event.key === "End" ? rows.length - 1 : -1; if (next < 0) return; event.preventDefault(); selectIndex(next, true); };
  const style = { height: height + "px" } as CSSProperties; const innerStyle = { height: rows.length * rowHeight + "px" } as CSSProperties;
  return (
    <div className={cx("ax-virtual-grid", className)} role="grid" aria-label={label} aria-rowcount={rows.length + 1} aria-colcount={columns.length}>
      <div className="ax-virtual-grid__header" role="row" style={{ gridTemplateColumns: template, paddingInlineEnd: "var(--ax-space-3)" }}>{columns.map((column) => <div key={column.key} role="columnheader">{column.header}</div>)}</div>
      <div ref={viewport} className="ax-virtual-grid__viewport" role="rowgroup" tabIndex={-1} style={style} onScroll={(event) => setScrollTop(event.currentTarget.scrollTop)}>
        {rows.length ? <div className="ax-virtual-grid__spacer" style={innerStyle}><div className="ax-virtual-grid__window" style={{ transform: "translateY(" + start * rowHeight + "px)" }}>{rendered.map((row, offset) => { const index = start + offset; const key = rowKey(row, index); return <div key={key} role="row" data-row={index} aria-rowindex={index + 2} aria-selected={key === selected} tabIndex={index === activeIndex ? 0 : -1} className="ax-virtual-grid__row" style={{ height: rowHeight, gridTemplateColumns: template }} onClick={() => selectIndex(index)} onKeyDown={(event) => onKeyDown(event, index)}>{columns.map((column) => <div key={column.key} role="gridcell" className="ax-virtual-grid__cell">{column.cell ? column.cell(row, index) : String((row as Record<string, unknown>)[column.key] ?? "")}</div>)}</div>; })}</div></div> : <div className="ax-virtual-grid__empty" role="status">{emptyText}</div>}
      </div>
    </div>
  );
}

export interface RichTextValue { html: string; text: string; }
export interface RichTextEditorProps { value?: string; defaultValue?: string; onChange?: (value: RichTextValue) => void; label?: string; disabled?: boolean; readOnly?: boolean; minHeight?: number; className?: string; }
const RICH_TAGS = new Set(["B","STRONG","I","EM","U","UL","OL","LI","P","DIV","BR"]);
const DROP_TAGS = new Set(["SCRIPT","STYLE","IFRAME","OBJECT","EMBED","SVG","MATH","TEMPLATE","IMG","VIDEO","AUDIO","LINK","META"]);
function cloneSafeNode(source: Node, target: Document): Node {
  if (source.nodeType === 3) return target.createTextNode(source.nodeValue ?? "");
  if (source.nodeType !== 1) return target.createDocumentFragment();
  const element = source as Element; const tag = element.tagName.toUpperCase(); const fragment = target.createDocumentFragment();
  if (DROP_TAGS.has(tag)) return fragment;
  const destination = RICH_TAGS.has(tag) && tag !== "DIV" ? target.createElement(tag.toLowerCase()) : RICH_TAGS.has(tag) ? target.createElement("p") : null;
  for (const child of Array.from(element.childNodes)) { const safe = cloneSafeNode(child, target); if (destination) destination.appendChild(safe); else if (safe.nodeType === 11) fragment.appendChild(safe); else fragment.appendChild(safe); }
  return destination ?? fragment;
}
const escapeText = (value: string) => value.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
function serializeSafe(node: Node): string {
  if (node.nodeType === 3) return escapeText(node.nodeValue ?? "");
  if (node.nodeType === 11) return Array.from(node.childNodes).map(serializeSafe).join("");
  if (node.nodeType !== 1) return "";
  const element = node as Element; const tag = element.tagName.toUpperCase(); if (DROP_TAGS.has(tag)) return ""; if (!RICH_TAGS.has(tag)) return Array.from(element.childNodes).map(serializeSafe).join("");
  const inner = Array.from(element.childNodes).map(serializeSafe).join(""); return tag === "BR" ? "<br>" : "<" + tag.toLowerCase() + ">" + inner + "</" + tag.toLowerCase() + ">";
}
function safeDocumentFragment(html: string): DocumentFragment {
  const parsed = new window.DOMParser().parseFromString(html, "text/html"); const target = document.implementation.createHTMLDocument(""); const output = target.createDocumentFragment();
  for (const child of Array.from(parsed.body.childNodes)) output.appendChild(cloneSafeNode(child, target)); return output;
}
/** 返回只包含白名单结构标签、无属性、无脚本与媒体节点、已转义文本的安全结果。 */
export function sanitizeRichText(html: string): RichTextValue {
  const target = document.implementation.createHTMLDocument(""); const holder = target.createElement("div"); holder.appendChild(safeDocumentFragment(html));
  return { html: Array.from(holder.childNodes).map(serializeSafe).join(""), text: holder.textContent ?? "" };
}

/** 编辑区粘贴只接收纯文本；输出输入由白名单序列化生成，不读取任意属性或事件。 */
export function RichTextEditor({ value, defaultValue = "", onChange, label = "富文本编辑器", disabled = false, readOnly = false, minHeight = 140, className }: RichTextEditorProps) {
  const root = useRef<HTMLDivElement>(null); const lastEmitted = useRef(value ?? defaultValue); const [formats, setFormats] = useState({ bold: false, italic: false, underline: false, unordered: false, ordered: false });
  const emit = () => { const node = root.current; if (!node) return; const output = sanitizeRichText(Array.from(node.childNodes).map(serializeSafe).join("")); lastEmitted.current = output.html; onChange?.(output); };
  const load = (html: string) => { const node = root.current; if (!node) return; const normalized = document.implementation.createHTMLDocument(""); const holder = normalized.createElement("div"); holder.appendChild(safeDocumentFragment(html)); node.replaceChildren(...Array.from(holder.childNodes).map((child) => document.importNode(child, true))); };
  useEffect(() => { load(defaultValue); }, []);
  useEffect(() => { if (value !== undefined && value !== lastEmitted.current) load(value); }, [value]);
  const run = (command: string, format: keyof typeof formats) => { if (disabled || readOnly) return; root.current?.focus(); if (typeof document.execCommand === "function") document.execCommand(command, false); setFormats((current) => ({ ...current, [format]: !current[format] })); emit(); };
  const paste = (event: ReactClipboardEvent<HTMLDivElement>) => { event.preventDefault(); if (disabled || readOnly) return; const text = event.clipboardData.getData("text/plain").slice(0, 20000); if (typeof document.execCommand === "function") document.execCommand("insertText", false, text); else { const selection = window.getSelection(); if (selection?.rangeCount) { const range = selection.getRangeAt(0); range.deleteContents(); range.insertNode(document.createTextNode(text)); range.collapse(false); } } emit(); };
  const tools: Array<{ key: keyof typeof formats; command: string; label: string; mark: string }> = [{ key: "bold", command: "bold", label: "加粗", mark: "B" }, { key: "italic", command: "italic", label: "斜体", mark: "I" }, { key: "underline", command: "underline", label: "下划线", mark: "U" }, { key: "unordered", command: "insertUnorderedList", label: "无序列表", mark: "•" }, { key: "ordered", command: "insertOrderedList", label: "有序列表", mark: "1." }];
  return (
    <div className={cx("ax-rich-text", className)} data-disabled={disabled || undefined}>
      <div className="ax-rich-text__toolbar" role="toolbar" aria-label={label}>{tools.map((tool) => <button key={tool.key} type="button" className="ax-rich-text__tool" aria-label={tool.label} aria-pressed={formats[tool.key]} disabled={disabled || readOnly} onMouseDown={(event) => event.preventDefault()} onClick={() => run(tool.command, tool.key)}>{tool.mark}</button>)}</div>
      <div ref={root} className="ax-rich-text__content" contentEditable={!disabled && !readOnly} suppressContentEditableWarning role="textbox" aria-multiline="true" aria-label={label} aria-disabled={disabled || undefined} aria-readonly={readOnly || undefined} tabIndex={disabled ? -1 : 0} style={{ minHeight }} onInput={emit} onPaste={paste} />
    </div>
  );
}
