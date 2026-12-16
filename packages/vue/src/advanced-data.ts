/**
 * @file advanced-data.ts
 * @author zhaoxiaowei
 * @date 2026/12/16
 * @responsibility 提供日期区间、层级选择、虚拟数据网格与安全富文本的 Vue 原生渲染实现。
 */
import { computed, defineComponent, h, nextTick, onBeforeUnmount, onMounted, ref, watch, type PropType, type VNode } from "vue";
import { AxiomIcon, AxiomIconButton } from "./primitives.js";

type Idle = () => void;
const cls = (...values: Array<string | false | undefined>) => values.filter(Boolean).join(" ");
const pad = (value: number) => String(value).padStart(2, "0");
const dateKey = (date: Date) => date.getFullYear() + "-" + pad(date.getMonth() + 1) + "-" + pad(date.getDate());
const parseDate = (value: string | undefined) => { const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value ?? ""); return match ? new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3])) : null; };
export interface DateRange { start: string; end: string; }

/** 受控区间日历：本地日期、起止选择、禁用日期与 Escape 触发焦点恢复。 */
export const AxiomDateRangePicker = defineComponent({
  name: "AxiomDateRangePicker",
  props: { modelValue: Object as PropType<DateRange>, defaultValue: { type: Object as PropType<DateRange>, default: () => ({ start: "", end: "" }) }, min: String, max: String, disabledDates: { type: Array as PropType<readonly string[]>, default: () => [] }, label: { type: String, default: "选择日期范围" }, className: String },
  emits: ["update:modelValue", "change"],
  setup(props, { emit }) {
    const inner = ref<DateRange>({ ...props.defaultValue }); const open = ref(false); const range = computed(() => props.modelValue ?? inner.value);
    const seed = parseDate(range.value.start) ?? new Date(); const view = ref({ year: seed.getFullYear(), month: seed.getMonth() });
    const root = ref<HTMLElement | null>(null), trigger = ref<HTMLButtonElement | null>(null); let detach: Idle | null = null;
    const release = () => { detach?.(); detach = null; };
    watch(open, (value) => {
      release(); if (!value || typeof document === "undefined") return;
      const outside = (event: MouseEvent) => { if (event.target && !root.value?.contains(event.target as Node)) open.value = false; };
      document.addEventListener("mousedown", outside); detach = () => document.removeEventListener("mousedown", outside);
    }); onBeforeUnmount(release);
    const commit = (next: DateRange, close = false) => { if (props.modelValue === undefined) inner.value = next; emit("update:modelValue", next); emit("change", next); if (close) { open.value = false; window.setTimeout(() => trigger.value?.focus(), 0); } };
    const disabled = (date: Date) => { const key = dateKey(date); return Boolean((props.min && key < props.min) || (props.max && key > props.max) || props.disabledDates.includes(key)); };
    const select = (date: Date) => { const key = dateKey(date); if (!range.value.start || range.value.end || key < range.value.start) commit({ start: key, end: "" }); else commit({ start: range.value.start, end: key }, true); };
    const shift = (delta: number) => { const next = new Date(view.value.year, view.value.month + delta, 1); view.value = { year: next.getFullYear(), month: next.getMonth() }; };
    const cells = computed(() => { const first = new Date(view.value.year, view.value.month, 1).getDay(); const days = new Date(view.value.year, view.value.month + 1, 0).getDate(); return [...Array.from({ length: first }, () => null), ...Array.from({ length: days }, (_, index) => new Date(view.value.year, view.value.month, index + 1))]; });
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") { event.preventDefault(); open.value = false; trigger.value?.focus(); return; }
      const direction = event.key === "ArrowRight" ? 1 : event.key === "ArrowLeft" ? -1 : event.key === "ArrowDown" ? 7 : event.key === "ArrowUp" ? -7 : 0; if (!direction) return; event.preventDefault();
      const buttons = Array.from((event.currentTarget as HTMLElement).querySelectorAll<HTMLButtonElement>(".ax-date-picker__day:not([disabled])")); const index = buttons.indexOf(document.activeElement as HTMLButtonElement); buttons[Math.max(0, Math.min(buttons.length - 1, index + direction))]?.focus();
    };
    return () => {
      const summary = range.value.start ? range.value.start + (range.value.end ? " 至 " + range.value.end : " 起") : "选择开始与结束日期";
      const panel = h("div", { class: "ax-date-picker__panel", role: "dialog", "aria-label": props.label, onKeydown: onKey }, [
        h("div", { class: "ax-date-picker__head" }, [h(AxiomIconButton, { icon: "chevron-left", label: "上个月", size: "sm", variant: "ghost", onClick: () => shift(-1) }), h("strong", { "aria-live": "polite" }, view.value.year + " 年 " + (view.value.month + 1) + " 月"), h(AxiomIconButton, { icon: "chevron-right", label: "下个月", size: "sm", variant: "ghost", onClick: () => shift(1) })]),
        h("div", { class: "ax-date-picker__week", "aria-hidden": "true" }, ["日", "一", "二", "三", "四", "五", "六"].map((day, index) => h("span", { key: index }, day))),
        h("div", { class: "ax-date-picker__grid" }, cells.value.map((date, index) => { if (!date) return h("span", { key: "blank-" + index, class: "ax-date-picker__blank", "aria-hidden": "true" }); const key = dateKey(date); const selected = key === range.value.start || key === range.value.end; return h("button", { key, type: "button", class: "ax-date-picker__day", disabled: disabled(date), "aria-label": key, "aria-pressed": selected, "data-selected": selected || undefined, "data-in-range": Boolean(range.value.start && range.value.end && key > range.value.start && key < range.value.end) || undefined, onClick: () => select(date) }, date.getDate()); })),
      ]);
      return h("div", { ref: root, class: cls("ax-date-picker", props.className) }, [
        h("div", { class: "ax-date-picker__control" }, [h("button", { ref: trigger, type: "button", class: "ax-input ax-date-picker__trigger", "aria-label": props.label, "aria-haspopup": "dialog", "aria-expanded": open.value, onClick: () => { open.value = !open.value; } }, [h(AxiomIcon, { name: "table", size: 16 }), h("span", summary)]), range.value.start ? h(AxiomIconButton, { icon: "x", label: "清空日期范围", size: "sm", variant: "ghost", onClick: () => commit({ start: "", end: "" }) }) : null]),
        open.value ? panel : null,
      ]);
    };
  },
});

export interface TreeNode { id: string; label: string; children?: readonly TreeNode[]; disabled?: boolean; }
interface FlatNode { node: TreeNode; depth: number; hasChildren: boolean; }
const allBranches = (nodes: readonly TreeNode[]): string[] => nodes.flatMap((node) => node.children?.length ? [node.id, ...allBranches(node.children)] : []);
const findNode = (nodes: readonly TreeNode[], id: string | null | undefined): TreeNode | undefined => { for (const node of nodes) { if (node.id === id) return node; const nested = findNode(node.children ?? [], id); if (nested) return nested; } return undefined; };
const filterNodes = (nodes: readonly TreeNode[], query: string): TreeNode[] => { const needle = query.trim().toLowerCase(); if (!needle) return [...nodes]; return nodes.flatMap((node) => { if (node.label.toLowerCase().includes(needle) || node.id.toLowerCase().includes(needle)) return [node]; const children = filterNodes(node.children ?? [], query); return children.length ? [{ ...node, children }] : []; }); };
const flattenNodes = (nodes: readonly TreeNode[], expanded: ReadonlySet<string>, depth = 0): FlatNode[] => nodes.flatMap((node) => { const hasChildren = Boolean(node.children?.length); const item: FlatNode = { node, depth, hasChildren }; return expanded.has(node.id) && hasChildren ? [item, ...flattenNodes(node.children!, expanded, depth + 1)] : [item]; });

/** 层级选择保留过滤、展开、禁用与键盘树遍历，对外只发出节点标识和节点对象。 */
export const AxiomTreeSelect = defineComponent({
  name: "AxiomTreeSelect",
  props: { nodes: { type: Array as PropType<readonly TreeNode[]>, required: true }, modelValue: { type: [String, null] as PropType<string | null>, default: undefined }, defaultValue: { type: [String, null] as PropType<string | null>, default: null }, placeholder: { type: String, default: "选择节点" }, label: { type: String, default: "树形选择" }, searchable: { type: Boolean, default: true }, clearable: { type: Boolean, default: true }, defaultExpanded: Array as PropType<readonly string[]>, className: String },
  emits: ["update:modelValue", "change"],
  setup(props, { emit }) {
    const inner = ref<string | null>(props.defaultValue); const current = computed(() => props.modelValue !== undefined ? props.modelValue : inner.value); const selected = computed(() => findNode(props.nodes, current.value));
    const open = ref(false), query = ref(""), expanded = ref(new Set<string>(props.defaultExpanded ?? allBranches(props.nodes))), active = ref<string | null>(current.value);
    const root = ref<HTMLElement | null>(null), trigger = ref<HTMLButtonElement | null>(null), tree = ref<HTMLElement | null>(null), search = ref<HTMLInputElement | null>(null); let detach: Idle | null = null;
    const filtered = computed(() => filterNodes(props.nodes, query.value)); const searching = computed(() => Boolean(query.value.trim())); const visibleExpanded = computed(() => searching.value ? new Set(allBranches(filtered.value)) : expanded.value); const flat = computed(() => flattenNodes(filtered.value, visibleExpanded.value));
    const release = () => { detach?.(); detach = null; };
    watch(open, async (value) => { release(); if (!value) return; active.value = current.value ?? flat.value.find((item) => !item.node.disabled)?.node.id ?? null; if (props.searchable) { await nextTick(); search.value?.focus(); } if (typeof document === "undefined") return; const outside = (event: MouseEvent) => { if (event.target && !root.value?.contains(event.target as Node)) open.value = false; }; document.addEventListener("mousedown", outside); detach = () => document.removeEventListener("mousedown", outside); }); onBeforeUnmount(release);
    const close = () => { open.value = false; query.value = ""; window.setTimeout(() => trigger.value?.focus(), 0); };
    const choose = (node: TreeNode) => { if (node.disabled) return; if (props.modelValue === undefined) inner.value = node.id; emit("update:modelValue", node.id); emit("change", node.id, node); close(); };
    const toggle = (id: string) => { const next = new Set(expanded.value); if (next.has(id)) next.delete(id); else next.add(id); expanded.value = next; };
    const focusItem = (id: string | null) => { if (!id) return; active.value = id; window.setTimeout(() => tree.value?.querySelector<HTMLButtonElement>('[data-node-id="' + id + '"]')?.focus(), 0); };
    const onTreeKey = (event: KeyboardEvent, item: FlatNode) => { const enabled = flat.value.filter((entry) => !entry.node.disabled); const index = enabled.findIndex((entry) => entry.node.id === item.node.id); if (event.key === "Escape") { event.preventDefault(); close(); } else if (event.key === "ArrowDown" || event.key === "ArrowUp") { event.preventDefault(); focusItem(enabled[Math.max(0, Math.min(enabled.length - 1, index + (event.key === "ArrowDown" ? 1 : -1)))]?.node.id ?? null); } else if (event.key === "Home" || event.key === "End") { event.preventDefault(); focusItem((event.key === "Home" ? enabled[0] : enabled.at(-1))?.node.id ?? null); } else if (event.key === "ArrowRight" && item.hasChildren) { event.preventDefault(); if (!visibleExpanded.value.has(item.node.id)) toggle(item.node.id); else focusItem(item.node.children?.[0]?.id ?? null); } else if (event.key === "ArrowLeft") { event.preventDefault(); if (item.hasChildren && visibleExpanded.value.has(item.node.id)) toggle(item.node.id); } else if (event.key === "Enter" || event.key === " ") { event.preventDefault(); choose(item.node); } };
    return () => h("div", { ref: root, class: cls("ax-tree-select", props.className) }, [
      h("div", { class: "ax-tree-select__control" }, [h("button", { ref: trigger, type: "button", class: "ax-input ax-tree-select__trigger", "aria-label": props.label, "aria-haspopup": "tree", "aria-expanded": open.value, onClick: () => { open.value = !open.value; } }, [h("span", { class: selected.value ? undefined : "ax-text-muted" }, selected.value?.label ?? props.placeholder), h(AxiomIcon, { name: "chevron-down", size: 16 })]), props.clearable && current.value !== null ? h(AxiomIconButton, { icon: "x", label: "清空选择", size: "sm", variant: "ghost", onClick: () => { if (props.modelValue === undefined) inner.value = null; emit("update:modelValue", null); emit("change", null); } }) : null]),
      open.value ? h("div", { class: "ax-tree-select__panel" }, [
        props.searchable ? h("div", { class: "ax-tree-select__search" }, [h(AxiomIcon, { name: "search", size: 15 }), h("input", { ref: search, type: "search", "aria-label": "筛选树节点", placeholder: "筛选节点", value: query.value, onInput: (event: Event) => { query.value = (event.target as HTMLInputElement).value; } })]) : null,
        flat.value.length ? h("div", { ref: tree, role: "tree", "aria-label": props.label, class: "ax-tree-select__tree" }, flat.value.map((item) => h("div", { key: item.node.id, role: "none", class: "ax-tree-select__row", "data-depth": item.depth, "data-active": active.value === item.node.id || undefined, style: { "--depth": item.depth } }, [
          item.hasChildren ? h("button", { type: "button", class: "ax-tree-select__toggle", "aria-label": (visibleExpanded.value.has(item.node.id) ? "折叠 " : "展开 ") + item.node.label, onClick: () => { toggle(item.node.id); active.value = item.node.id; } }, [h(AxiomIcon, { name: visibleExpanded.value.has(item.node.id) ? "chevron-down" : "chevron-right", size: 14 })]) : h("span", { class: "ax-tree-select__spacer", "aria-hidden": "true" }),
          h("button", { type: "button", role: "treeitem", class: "ax-tree-select__item", "data-node-id": item.node.id, "aria-level": item.depth + 1, "aria-expanded": item.hasChildren ? visibleExpanded.value.has(item.node.id) : undefined, "aria-selected": item.node.id === current.value, "aria-disabled": item.node.disabled || undefined, tabindex: active.value === item.node.id ? 0 : -1, onFocus: () => { active.value = item.node.id; }, onKeydown: (event: KeyboardEvent) => onTreeKey(event, item), onClick: () => choose(item.node) }, [h("span", item.node.label), item.node.id === current.value ? h(AxiomIcon, { name: "check", size: 15 }) : null]),
        ]))) : h("div", { class: "ax-tree-select__empty", role: "status" }, "没有匹配的节点"),
      ]) : null,
    ]);
  },
});

export interface VirtualColumn<T> { key: string; header: string; width?: number; cell?: (row: T, index: number) => VNode | string | number | null; }
export const AxiomVirtualDataGrid = defineComponent({
  name: "AxiomVirtualDataGrid",
  props: { rows: { type: Array as PropType<readonly Record<string, unknown>[]>, required: true }, columns: { type: Array as PropType<readonly VirtualColumn<Record<string, unknown>>[]>, required: true }, rowHeight: { type: Number, default: 38 }, height: { type: Number, default: 320 }, overscan: { type: Number, default: 4 }, rowKey: { type: Function as PropType<(row: Record<string, unknown>, index: number) => string>, required: true }, label: { type: String, default: "数据网格" }, selectedKey: String, emptyText: { type: String, default: "暂无数据" }, className: String },
  emits: ["select"],
  setup(props, { emit }) {
    const scrollTop = ref(0), inner = ref<string | null>(null), viewport = ref<HTMLElement | null>(null); const selected = computed(() => props.selectedKey !== undefined ? props.selectedKey : inner.value); const activeIndex = computed(() => Math.max(0, props.rows.findIndex((row, index) => props.rowKey(row, index) === selected.value)));
    const start = computed(() => Math.max(0, Math.floor(scrollTop.value / props.rowHeight) - props.overscan)); const end = computed(() => Math.min(props.rows.length, start.value + Math.ceil(props.height / props.rowHeight) + props.overscan * 2)); const rendered = computed(() => props.rows.slice(start.value, end.value)); const template = computed(() => props.columns.map((column) => column.width ? column.width + "px" : "minmax(0, 1fr)").join(" "));
    const selectIndex = (index: number, focus = false) => { const row = props.rows[index]; if (!row) return; const key = props.rowKey(row, index); if (props.selectedKey === undefined) inner.value = key; emit("select", key, row, index); const node = viewport.value; if (node) { const top = index * props.rowHeight; if (top < node.scrollTop || top + props.rowHeight > node.scrollTop + props.height) node.scrollTop = Math.max(0, top - props.rowHeight); } if (focus) window.setTimeout(() => viewport.value?.querySelector<HTMLElement>('[data-row="' + index + '"]')?.focus(), 0); };
    const onKey = (event: KeyboardEvent, index: number) => { const next = event.key === "ArrowDown" ? Math.min(props.rows.length - 1, index + 1) : event.key === "ArrowUp" ? Math.max(0, index - 1) : event.key === "Home" ? 0 : event.key === "End" ? props.rows.length - 1 : -1; if (next < 0) return; event.preventDefault(); selectIndex(next, true); };
    return () => {
      const rows: VNode[] = rendered.value.map((row, offset) => {
        const index = start.value + offset; const key = props.rowKey(row, index);
        const cells = props.columns.map((column) => h("div", { key: column.key, role: "gridcell", class: "ax-virtual-grid__cell" }, column.cell ? (column.cell(row, index) ?? "") : String(row[column.key] ?? "")));
        return h("div", { key, role: "row", "data-row": index, "aria-rowindex": index + 2, "aria-selected": key === selected.value, tabindex: index === activeIndex.value ? 0 : -1, class: "ax-virtual-grid__row", style: { height: props.rowHeight + "px", gridTemplateColumns: template.value }, onClick: () => selectIndex(index), onFocus: () => { if (props.selectedKey === undefined) inner.value = key; }, onKeydown: (event: KeyboardEvent) => onKey(event, index) }, cells);
      });
      return h("div", { class: cls("ax-virtual-grid", props.className), role: "grid", "aria-label": props.label, "aria-rowcount": props.rows.length + 1, "aria-colcount": props.columns.length }, [
        h("div", { class: "ax-virtual-grid__header", role: "row", style: { gridTemplateColumns: template.value, paddingInlineEnd: "var(--ax-space-3)" } }, props.columns.map((column) => h("div", { key: column.key, role: "columnheader" }, column.header))),
        h("div", { ref: viewport, class: "ax-virtual-grid__viewport", role: "rowgroup", tabindex: -1, style: { height: props.height + "px" }, onScroll: (event: Event) => { scrollTop.value = (event.target as HTMLElement).scrollTop; } }, props.rows.length ? h("div", { class: "ax-virtual-grid__spacer", style: { height: props.rows.length * props.rowHeight + "px" } }, [
          h("div", { class: "ax-virtual-grid__window", style: { transform: "translateY(" + start.value * props.rowHeight + "px)" } }, rows),
        ]) : h("div", { class: "ax-virtual-grid__empty", role: "status" }, props.emptyText)),
      ]);
    };
  },
});

const RICH_TAGS = new Set(["B", "STRONG", "I", "EM", "U", "UL", "OL", "LI", "P", "DIV", "BR"]);
const DROP_TAGS = new Set(["SCRIPT", "STYLE", "IFRAME", "OBJECT", "EMBED", "SVG", "MATH", "TEMPLATE", "IMG", "VIDEO", "AUDIO", "LINK", "META"]);
function cloneSafe(source: Node, target: Document): Node {
  if (source.nodeType === 3) return target.createTextNode(source.nodeValue ?? ""); if (source.nodeType !== 1) return target.createDocumentFragment();
  const element = source as Element, tag = element.tagName.toUpperCase(), fragment = target.createDocumentFragment(); if (DROP_TAGS.has(tag)) return fragment;
  const destination = RICH_TAGS.has(tag) ? target.createElement(tag === "DIV" ? "p" : tag.toLowerCase()) : null;
  for (const child of Array.from(element.childNodes)) { const safe = cloneSafe(child, target); if (destination) destination.appendChild(safe); else if (safe.nodeType === 11) { while (safe.firstChild) fragment.appendChild(safe.firstChild); } else fragment.appendChild(safe); }
  return destination ?? fragment;
}
const escapeText = (value: string) => value.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
function serializeSafe(node: Node): string {
  if (node.nodeType === 3) return escapeText(node.nodeValue ?? ""); if (node.nodeType === 11) return Array.from(node.childNodes).map(serializeSafe).join(""); if (node.nodeType !== 1) return "";
  const element = node as Element, tag = element.tagName.toUpperCase(); if (DROP_TAGS.has(tag)) return ""; if (!RICH_TAGS.has(tag)) return Array.from(element.childNodes).map(serializeSafe).join("");
  return tag === "BR" ? "<br>" : "<" + tag.toLowerCase() + ">" + Array.from(element.childNodes).map(serializeSafe).join("") + "</" + tag.toLowerCase() + ">";
}
function safeFragment(html: string, target: Document): DocumentFragment { const parsed = new window.DOMParser().parseFromString(html, "text/html"), output = target.createDocumentFragment(); for (const child of Array.from(parsed.body.childNodes)) output.appendChild(cloneSafe(child, target)); return output; }
/** 白名单清洗 HTML，返回无属性安全结构与纯文本。 */
export function sanitizeRichText(html: string): { html: string; text: string } { const target = document.implementation.createHTMLDocument(""); const holder = target.createElement("div"); holder.appendChild(safeFragment(html, target)); return { html: Array.from(holder.childNodes).map(serializeSafe).join(""), text: holder.textContent ?? "" }; }

/** 安全富文本：只保留格式白名单与纯文本，不持久化属性、链接、图片或可执行节点。 */
export const AxiomRichTextEditor = defineComponent({
  name: "AxiomRichTextEditor",
  props: { modelValue: String, defaultValue: { type: String, default: "" }, label: { type: String, default: "富文本编辑器" }, disabled: Boolean, readOnly: Boolean, minHeight: { type: Number, default: 140 }, className: String },
  emits: ["update:modelValue", "change"],
  setup(props, { emit }) {
    const root = ref<HTMLElement | null>(null); let lastEmitted = props.modelValue ?? props.defaultValue; const formats = ref({ bold: false, italic: false, underline: false, unordered: false, ordered: false });
    const serialize = () => root.value ? sanitizeRichText(Array.from(root.value.childNodes).map(serializeSafe).join("")) : { html: "", text: "" };
    const emitValue = () => { const output = serialize(); lastEmitted = output.html; emit("update:modelValue", output.html); emit("change", output); };
    const load = (html: string) => { if (!root.value) return; const normalized = document.implementation.createHTMLDocument(""); const holder = normalized.createElement("div"); holder.appendChild(safeFragment(html, normalized)); root.value.replaceChildren(...Array.from(holder.childNodes).map((child) => document.importNode(child, true))); };
    onMounted(() => load(props.defaultValue)); watch(() => props.modelValue, (value) => { if (value !== undefined && value !== lastEmitted) load(value); });
    const run = (command: string, format: keyof typeof formats.value) => { if (props.disabled || props.readOnly) return; root.value?.focus(); if (typeof document.execCommand === "function") document.execCommand(command, false); formats.value = { ...formats.value, [format]: !formats.value[format] }; emitValue(); };
    const paste = (event: ClipboardEvent) => { event.preventDefault(); if (props.disabled || props.readOnly) return; const text = event.clipboardData?.getData("text/plain").slice(0, 20000) ?? ""; if (typeof document.execCommand === "function") document.execCommand("insertText", false, text); else { const selection = window.getSelection(); if (selection?.rangeCount) { const range = selection.getRangeAt(0); range.deleteContents(); range.insertNode(document.createTextNode(text)); range.collapse(false); } } emitValue(); };
    const tools: Array<{ key: keyof typeof formats.value; command: string; label: string; mark: string }> = [{ key: "bold", command: "bold", label: "加粗", mark: "B" }, { key: "italic", command: "italic", label: "斜体", mark: "I" }, { key: "underline", command: "underline", label: "下划线", mark: "U" }, { key: "unordered", command: "insertUnorderedList", label: "无序列表", mark: "•" }, { key: "ordered", command: "insertOrderedList", label: "有序列表", mark: "1." }];
    return () => h("div", { class: cls("ax-rich-text", props.className), "data-disabled": props.disabled || undefined }, [
      h("div", { class: "ax-rich-text__toolbar", role: "toolbar", "aria-label": props.label }, tools.map((tool) => h("button", { key: tool.key, type: "button", class: "ax-rich-text__tool", "aria-label": tool.label, "aria-pressed": formats.value[tool.key], disabled: props.disabled || props.readOnly, onMousedown: (event: MouseEvent) => event.preventDefault(), onClick: () => run(tool.command, tool.key) }, tool.mark))),
      h("div", { ref: root, class: "ax-rich-text__content", contenteditable: !props.disabled && !props.readOnly, role: "textbox", "aria-multiline": "true", "aria-label": props.label, "aria-disabled": props.disabled || undefined, "aria-readonly": props.readOnly || undefined, tabindex: props.disabled ? -1 : 0, style: { minHeight: props.minHeight + "px" }, onInput: emitValue, onPaste: paste }),
    ]);
  },
});
