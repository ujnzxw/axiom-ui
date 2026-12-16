/**
 * @file advanced-grid.ts
 * @author zhaoxiaowei
 * @date 2026/12/16
 * @responsibility 实现与 React 版本契约一致的 Vue 高级数据网格。
 */
import { computed, defineComponent, h, onMounted, ref, watch, type PropType, type VNodeChild } from "vue";
import { AxiomIcon } from "./primitives.js";

export type GridRow = Record<string, unknown>;
export interface GridSort { key: string; direction: "asc" | "desc"; }
export interface GridColumn {
  key: string;
  header: string;
  accessor?: (row: GridRow, index: number) => unknown;
  cell?: (row: GridRow, index: number) => VNodeChild;
  width?: number;
  minWidth?: number;
  maxWidth?: number;
  sortable?: boolean;
  filterable?: boolean;
  filter?: (row: GridRow, query: string) => boolean;
  movable?: boolean;
  align?: "start" | "center" | "end";
  pinned?: "left" | "right";
}
export interface GridPagination { page?: number; defaultPage?: number; pageSize?: number; defaultPageSize?: number; pageSizeOptions?: readonly number[]; total?: number; server?: boolean; onPageChange?: (page: number) => void; onPageSizeChange?: (size: number) => void; }

const cellText = (value: unknown) => value == null ? "" : typeof value === "object" ? JSON.stringify(value) : String(value);
interface IndexedRow { row: GridRow; sourceIndex: number; }
const pageSlice = <T,>(rows: readonly T[], page: number, size: number, enabled: boolean) => enabled ? rows.slice((page - 1) * size, page * size) : rows;
const compare = (a: unknown, b: unknown) => {
  if (a == null && b == null) return 0;
  if (a == null) return 1;
  if (b == null) return -1;
  if (typeof a === "number" && typeof b === "number") return a - b;
  return cellText(a).localeCompare(cellText(b), "zh-CN", { numeric: true, sensitivity: "base" });
};

export const AxiomDataGrid = defineComponent({
  name: "AxiomDataGrid",
  props: {
    rows: { type: Array as PropType<readonly GridRow[]>, required: true },
    columns: { type: Array as PropType<readonly GridColumn[]>, required: true },
    rowKey: { type: Function as PropType<(row: GridRow, index: number) => string>, required: true },
    label: { type: String, default: "数据表格" },
    caption: String,
    density: { type: String as PropType<"compact" | "comfortable">, default: "comfortable" },
    virtualized: Boolean,
    height: { type: Number, default: 320 },
    rowHeight: Number,
    overscan: { type: Number, default: 4 },
    sort: Array as PropType<readonly GridSort[]>,
    defaultSort: { type: Array as PropType<readonly GridSort[]>, default: () => [] },
    onSortChange: Function as PropType<(sort: GridSort[]) => void>,
    multiSort: Boolean,
    filters: Object as PropType<Readonly<Record<string, string>>>,
    defaultFilters: { type: Object as PropType<Readonly<Record<string, string>>>, default: () => ({}) },
    onFiltersChange: Function as PropType<(filters: Record<string, string>) => void>,
    visibleColumns: Array as PropType<readonly string[]>,
    defaultHidden: { type: Array as PropType<readonly string[]>, default: () => [] },
    onVisibleColumnsChange: Function as PropType<(keys: string[]) => void>,
    widths: Object as PropType<Readonly<Record<string, number>>>,
    defaultWidths: { type: Object as PropType<Readonly<Record<string, number>>>, default: () => ({}) },
    onWidthsChange: Function as PropType<(widths: Record<string, number>) => void>,
    columnOrder: Array as PropType<readonly string[]>,
    defaultColumnOrder: Array as PropType<readonly string[]>,
    onColumnOrderChange: Function as PropType<(order: string[]) => void>,
    groupBy: String,
    expandedGroups: Array as PropType<readonly string[]>,
    defaultExpandedGroups: { type: Array as PropType<readonly string[]>, default: () => [] },
    onExpandedGroupsChange: Function as PropType<(keys: string[]) => void>,
    expandedRowKeys: Array as PropType<readonly string[]>,
    defaultExpandedRowKeys: { type: Array as PropType<readonly string[]>, default: () => [] },
    onExpandedRowKeysChange: Function as PropType<(keys: string[]) => void>,
    renderExpanded: Function as PropType<(row: GridRow, index: number) => VNodeChild>,
    selectionMode: { type: String as PropType<"none" | "single" | "multiple">, default: "none" },
    selectedKeys: Array as PropType<readonly string[]>,
    defaultSelectedKeys: { type: Array as PropType<readonly string[]>, default: () => [] },
    onSelectionChange: Function as PropType<(keys: string[], rows: GridRow[]) => void>,
    batchActions: Function as PropType<(keys: readonly string[], rows: readonly GridRow[], clear: () => void) => VNodeChild>,
    pagination: Object as PropType<GridPagination>,
    loading: Boolean,
    error: String,
    onRetry: Function as PropType<() => void>,
    empty: { type: String, default: "暂无数据" },
    className: String,
    onRowClick: Function as PropType<(row: GridRow, index: number) => void>,
  },
  setup(props, { slots }) {
    const innerSort = ref<GridSort[]>([...(props.defaultSort ?? [])]);
    const activeSort = computed(() => props.sort ? [...props.sort] : innerSort.value);
    const innerFilters = ref<Record<string, string>>({ ...(props.defaultFilters ?? {}) });
    const activeFilters = computed(() => props.filters ? { ...props.filters } : innerFilters.value);
    const allKeys = computed(() => props.columns.map((column) => column.key));
    const innerHidden = ref<string[]>(props.visibleColumns ? [] : [...(props.defaultHidden ?? [])]);
    const hidden = computed(() => props.visibleColumns ? allKeys.value.filter((key) => !props.visibleColumns?.includes(key)) : innerHidden.value);
    const innerWidths = ref<Record<string, number>>({ ...(props.defaultWidths ?? {}) });
    const activeWidths = computed(() => props.widths ? { ...props.widths } : innerWidths.value);
    const innerOrder = ref<string[]>([...(props.defaultColumnOrder ?? allKeys.value)]);
    const innerGroups = ref<string[]>([...(props.defaultExpandedGroups ?? [])]);
    const activeGroups = computed(() => props.expandedGroups ? [...props.expandedGroups] : innerGroups.value);
    const innerExpanded = ref<string[]>([...(props.defaultExpandedRowKeys ?? [])]);
    const activeExpanded = computed(() => props.expandedRowKeys ? [...props.expandedRowKeys] : innerExpanded.value);
    const innerSelected = ref<string[]>([...(props.defaultSelectedKeys ?? [])]);
    const activeSelected = computed(() => props.selectedKeys ? [...props.selectedKeys] : innerSelected.value);
    const innerPage = ref(props.pagination?.defaultPage ?? 1);
    const page = computed(() => props.pagination?.page ?? innerPage.value);
    const innerPageSize = ref(props.pagination?.defaultPageSize ?? 10);
    const pageSize = computed(() => props.pagination?.pageSize ?? innerPageSize.value);
    const server = computed(() => Boolean(props.pagination?.server));
    const scrollTop = ref(0); const draggingKey = ref<string | null>(null); const root = ref<HTMLElement | null>(null); const selectAll = ref<HTMLInputElement | null>(null);
    const ordered = computed(() => {
      const base = (props.columnOrder ?? innerOrder.value).filter((key) => allKeys.value.includes(key));
      const keys = [...base, ...allKeys.value.filter((key) => !base.includes(key))].filter((key) => !hidden.value.includes(key));
      const columns = keys.map((key) => props.columns.find((column) => column.key === key)).filter((column): column is GridColumn => Boolean(column));
      const left = columns.filter((column) => column.pinned === "left"); const right = columns.filter((column) => column.pinned === "right");
      return [...left, ...columns.filter((column) => column.pinned !== "left" && column.pinned !== "right"), ...right];
    });
    const valueOf = (row: GridRow, column: GridColumn, index: number) => column.accessor ? column.accessor(row, index) : row[column.key];
    const filteredSorted = computed<IndexedRow[]>(() => {
      const source = props.rows.map((row, sourceIndex) => ({ row, sourceIndex }));
      if (server.value) return source;
      let entries = source;
      for (const column of props.columns) {
        const query = activeFilters.value[column.key]?.trim(); if (!query) continue;
        entries = entries.filter(({ row, sourceIndex }) => column.filter ? column.filter(row, query) : cellText(valueOf(row, column, sourceIndex)).toLowerCase().includes(query.toLowerCase()));
      }
      if (activeSort.value.length) entries.sort((a, b) => {
        for (const item of activeSort.value) {
          const column = props.columns.find((entry) => entry.key === item.key); if (!column) continue;
          const delta = compare(valueOf(a.row, column, a.sourceIndex), valueOf(b.row, column, b.sourceIndex)); if (delta) return item.direction === "asc" ? delta : -delta;
        }
        return a.sourceIndex - b.sourceIndex;
      });
      return entries;
    });
    const total = computed(() => server.value ? props.pagination?.total ?? props.rows.length : filteredSorted.value.length);
    const safePageSize = computed(() => Math.max(1, pageSize.value));
    const pageCount = computed(() => Math.max(1, Math.ceil(total.value / safePageSize.value)));
    const safePage = computed(() => Math.min(Math.max(1, page.value), pageCount.value));
    const pageEntries = computed(() => server.value ? filteredSorted.value : pageSlice(filteredSorted.value, safePage.value, safePageSize.value, Boolean(props.pagination)));
    const rowHeightValue = computed(() => props.rowHeight ?? (props.density === "compact" ? 32 : 40));
    const canVirtualize = computed(() => props.virtualized && !props.groupBy && !props.renderExpanded && !props.loading && !props.error);
    const windowStart = computed(() => canVirtualize.value ? Math.max(0, Math.floor(scrollTop.value / rowHeightValue.value) - props.overscan) : 0);
    const windowCount = computed(() => Math.ceil(props.height / rowHeightValue.value) + props.overscan * 2);
    const windowEnd = computed(() => canVirtualize.value ? Math.min(pageEntries.value.length, windowStart.value + windowCount.value) : pageEntries.value.length);
    const selectedRows = computed(() => props.rows.filter((row, index) => activeSelected.value.includes(props.rowKey(row, index))));
    const grouped = computed(() => {
      if (!props.groupBy) return null; const column = props.columns.find((entry) => entry.key === props.groupBy); if (!column) return null;
      const groups = new Map<string, Array<{ row: GridRow; index: number }>>(); pageEntries.value.forEach(({ row, sourceIndex }) => { const key = cellText(valueOf(row, column, sourceIndex)) || "未分组"; const list = groups.get(key) ?? []; list.push({ row, index: sourceIndex }); groups.set(key, list); }); return [...groups.entries()];
    });
    const leadingWidth = computed(() => (props.selectionMode !== "none" ? 44 : 0) + (props.renderExpanded ? 36 : 0));
    const offsetFor = (column: GridColumn) => {
      if (column.pinned === "left") return leadingWidth.value + ordered.value.filter((item) => item.pinned === "left" && ordered.value.indexOf(item) < ordered.value.indexOf(column)).reduce((sum, item) => sum + (activeWidths.value[item.key] ?? item.width ?? 160), 0) + "px";
      if (column.pinned === "right") return ordered.value.filter((item) => item.pinned === "right" && ordered.value.indexOf(item) > ordered.value.indexOf(column)).reduce((sum, item) => sum + (activeWidths.value[item.key] ?? item.width ?? 160), 0) + "px";
      return undefined;
    };
    const cellStyle = (column: GridColumn) => ({ width: (activeWidths.value[column.key] ?? column.width ?? 160) + "px", minWidth: (activeWidths.value[column.key] ?? column.width ?? 160) + "px", justifyContent: column.align === "end" ? "flex-end" : column.align === "center" ? "center" : "flex-start", ...(column.pinned ? { position: "sticky", [column.pinned]: offsetFor(column) } : {}) });
    const leadingCellStyle = (offset: number) => ({ position: "sticky", left: offset + "px" });
    const template = computed(() => (props.selectionMode !== "none" ? "44px " : "") + (props.renderExpanded ? "36px " : "") + ordered.value.map((column) => (activeWidths.value[column.key] ?? column.width ?? 160) + "px").join(" "));
    const updateSort = (key: string, additive: boolean) => {
      const existing = activeSort.value.find((entry) => entry.key === key); const direction: "asc" | "desc" | null = existing?.direction === "asc" ? "desc" : existing?.direction === "desc" ? null : "asc";
      let next = additive && props.multiSort ? activeSort.value.filter((entry) => entry.key !== key) : []; if (direction) next = [...next, { key, direction }];
      if (props.sort === undefined) innerSort.value = next; props.onSortChange?.(next);
    };
    const updateFilters = (key: string, value: string) => { const next = { ...activeFilters.value }; if (value) next[key] = value; else delete next[key]; if (props.filters === undefined) innerFilters.value = next; props.onFiltersChange?.(next); };
    const updateHidden = (key: string, show: boolean) => { const next = show ? hidden.value.filter((item) => item !== key) : [...hidden.value, key]; if (props.visibleColumns === undefined) innerHidden.value = next; props.onVisibleColumnsChange?.(allKeys.value.filter((item) => !next.includes(item))); };
    const updateWidth = (column: GridColumn, raw: number) => { const width = Math.max(column.minWidth ?? 64, Math.min(column.maxWidth ?? 640, Math.round(raw))); const next = { ...activeWidths.value, [column.key]: width }; if (props.widths === undefined) innerWidths.value = next; props.onWidthsChange?.(next); };
    const resizeStart = (column: GridColumn, event: PointerEvent) => { event.preventDefault(); event.stopPropagation(); const x = event.clientX; const start = activeWidths.value[column.key] ?? column.width ?? 160; const move = (next: globalThis.PointerEvent) => updateWidth(column, start + next.clientX - x); const stop = () => { window.removeEventListener("pointermove", move); window.removeEventListener("pointerup", stop); }; window.addEventListener("pointermove", move); window.addEventListener("pointerup", stop); };
    const resizeKey = (column: GridColumn, event: KeyboardEvent) => { if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return; event.preventDefault(); updateWidth(column, (activeWidths.value[column.key] ?? column.width ?? 160) + (event.key === "ArrowRight" ? 12 : -12)); };
    const reorder = (source: string, target: string) => { if (source === target || props.columns.find((column) => column.key === source)?.movable === false) return; const displayed = ordered.value.map((column) => column.key); const sourcePosition = displayed.indexOf(source); const targetPosition = displayed.indexOf(target); if (sourcePosition < 0 || targetPosition < 0) return; const keys = displayed.filter((key) => key !== source); const at = keys.indexOf(target); if (at < 0) return; keys.splice(sourcePosition < targetPosition ? at + 1 : at, 0, source); const base = props.columnOrder ?? innerOrder.value; const next = [...keys, ...base.filter((key) => allKeys.value.includes(key) && !keys.includes(key))]; if (props.columnOrder === undefined) innerOrder.value = next; props.onColumnOrderChange?.(next); };
    const moveColumn = (column: GridColumn, event: KeyboardEvent) => { if (!event.altKey || (event.key !== "ArrowLeft" && event.key !== "ArrowRight")) return; const keys = ordered.value.map((item) => item.key); const index = keys.indexOf(column.key); const target = keys[index + (event.key === "ArrowLeft" ? -1 : 1)]; if (target) { event.preventDefault(); reorder(column.key, target); } };
    const toggleGroup = (key: string) => { const next = activeGroups.value.includes(key) ? activeGroups.value.filter((item) => item !== key) : [...activeGroups.value, key]; if (props.expandedGroups === undefined) innerGroups.value = next; props.onExpandedGroupsChange?.(next); };
    const toggleExpanded = (key: string) => { const next = activeExpanded.value.includes(key) ? activeExpanded.value.filter((item) => item !== key) : [...activeExpanded.value, key]; if (props.expandedRowKeys === undefined) innerExpanded.value = next; props.onExpandedRowKeysChange?.(next); };
    const commitSelection = (keys: string[]) => { const nextRows = props.rows.filter((row, index) => keys.includes(props.rowKey(row, index))); if (props.selectedKeys === undefined) innerSelected.value = keys; props.onSelectionChange?.(keys, nextRows); };
    const toggleRow = (key: string) => { if (props.selectionMode === "none") return; commitSelection(props.selectionMode === "single" ? [key] : activeSelected.value.includes(key) ? activeSelected.value.filter((item) => item !== key) : [...activeSelected.value, key]); };
    const visibleKeys = computed(() => filteredSorted.value.map(({ row, sourceIndex }) => props.rowKey(row, sourceIndex)));
    const allSelected = computed(() => visibleKeys.value.length > 0 && visibleKeys.value.every((key) => activeSelected.value.includes(key)));
    const someSelected = computed(() => visibleKeys.value.some((key) => activeSelected.value.includes(key)));
    const syncIndeterminate = () => { if (selectAll.value) selectAll.value.indeterminate = someSelected.value && !allSelected.value; };
    watch([allSelected, someSelected], syncIndeterminate, { flush: "post" });
    onMounted(syncIndeterminate);
    const toggleAll = () => commitSelection(allSelected.value ? activeSelected.value.filter((key) => !visibleKeys.value.includes(key)) : [...new Set([...activeSelected.value, ...visibleKeys.value])]);
    const changePage = (next: number) => { const bounded = Math.min(Math.max(1, next), pageCount.value); if (props.pagination?.page === undefined) innerPage.value = bounded; props.pagination?.onPageChange?.(bounded); };
    const changePageSize = (next: number) => { if (props.pagination?.pageSize === undefined) innerPageSize.value = next; if (props.pagination?.page === undefined) innerPage.value = 1; else if (safePage.value !== 1) props.pagination.onPageChange?.(1); props.pagination?.onPageSizeChange?.(next); };
    const headerRows = computed(() => props.caption ? 2 : 1);
    const isExpandedEntry = ({ row, sourceIndex }: IndexedRow) => Boolean(props.renderExpanded) && activeExpanded.value.includes(props.rowKey(row, sourceIndex));
    const renderRow = ({ row, sourceIndex }: IndexedRow, displayIndex: number, ariaIndex = displayIndex) => {
      const key = props.rowKey(row, sourceIndex); const expanded = activeExpanded.value.includes(key) && Boolean(props.renderExpanded);
      const rowNode = h("div", { key, role: "row", "aria-rowindex": headerRows.value + ariaIndex + 1, "aria-selected": props.selectionMode !== "none" ? activeSelected.value.includes(key) : undefined, tabindex: 0, class: "ax-grid__row", style: { height: rowHeightValue.value + "px" }, "data-row": displayIndex,
        onClick: () => props.onRowClick?.(row, sourceIndex),
        onKeydown: (event: KeyboardEvent) => { if (event.key === "ArrowDown" || event.key === "ArrowUp") { event.preventDefault(); const next = event.key === "ArrowDown" ? displayIndex + 1 : displayIndex - 1; root.value?.querySelector<HTMLElement>('[data-row="' + next + '"]')?.focus(); } else if (event.key === " " && props.selectionMode !== "none" && event.target === event.currentTarget) { event.preventDefault(); toggleRow(key); } },
      }, [
        props.selectionMode !== "none" ? h("div", { role: "gridcell", class: "ax-grid__cell ax-grid__select ax-grid__cell--pinned", style: leadingCellStyle(0) }, [h("input", { type: props.selectionMode === "single" ? "radio" : "checkbox", "aria-label": "选择 " + key, checked: activeSelected.value.includes(key), onClick: (event: MouseEvent) => event.stopPropagation(), onChange: () => toggleRow(key) })]) : null,
        props.renderExpanded ? h("div", { role: "gridcell", class: "ax-grid__cell ax-grid__select ax-grid__cell--pinned", style: leadingCellStyle(props.selectionMode !== "none" ? 44 : 0) }, [h("button", { type: "button", class: "ax-grid__icon-button", "aria-label": (expanded ? "折叠" : "展开") + "详情", "aria-expanded": expanded, onClick: (event: MouseEvent) => { event.stopPropagation(); toggleExpanded(key); } }, [h(AxiomIcon, { name: expanded ? "chevron-down" : "chevron-right", size: 15 })])]) : null,
        ...ordered.value.map((column) => h("div", { key: column.key, role: "gridcell", class: ["ax-grid__cell", column.pinned && "ax-grid__cell--pinned"], style: cellStyle(column) }, [column.cell ? column.cell(row, sourceIndex) : cellText(valueOf(row, column, sourceIndex))])),
      ]);
      return expanded ? [rowNode, h("div", { key: key + "-details", role: "row", "aria-rowindex": headerRows.value + ariaIndex + 2, class: "ax-grid__details" }, [h("div", { role: "gridcell", style: { gridColumn: "1 / -1" } }, [props.renderExpanded?.(row, sourceIndex)])])] : [rowNode];
    };
    const bodyRows = () => {
      if (props.loading) return [h("div", { class: "ax-grid__state", role: "status" }, "正在加载数据…")];
      if (props.error) return [h("div", { class: "ax-grid__state ax-grid__state--error", role: "alert" }, [props.error, props.onRetry ? h("button", { type: "button", onClick: props.onRetry }, "重试") : null])];
      const nodes: VNodeChild[] = [];
      if (grouped.value) { let displayIndex = 0; let ariaIndex = 0; for (const [group, entries] of grouped.value) { const open = activeGroups.value.includes(group); nodes.push(h("div", { key: "group-" + group, role: "row", "aria-rowindex": headerRows.value + ariaIndex + 1, class: "ax-grid__group" }, [h("div", { role: "gridcell", style: { gridColumn: "1 / -1" } }, [h("button", { type: "button", class: "ax-grid__group-toggle", "aria-expanded": open, onClick: () => toggleGroup(group) }, [h(AxiomIcon, { name: open ? "chevron-down" : "chevron-right", size: 15 }), h("strong", group), h("span", entries.length + " 项")])])])); ariaIndex += 1; if (open) for (const entry of entries) { const indexed = { row: entry.row, sourceIndex: entry.index }; const expanded = isExpandedEntry(indexed); nodes.push(...renderRow(indexed, displayIndex++, ariaIndex)); ariaIndex += expanded ? 2 : 1; } } }
      else { const rowOffsets: number[] = []; let logicalIndex = 0; for (const entry of pageEntries.value) { rowOffsets.push(logicalIndex); logicalIndex += isExpandedEntry(entry) ? 2 : 1; } for (let index = windowStart.value; index < windowEnd.value; index += 1) { const entry = pageEntries.value[index]; if (entry) nodes.push(...renderRow(entry, index, rowOffsets[index] ?? index)); } }
      return nodes.length ? nodes : [h("div", { class: "ax-grid__state", role: "status" }, slots.empty?.() ?? props.empty)];
    };
    return () => {
      const widthTotal = ordered.value.reduce((sum, column) => sum + (activeWidths.value[column.key] ?? column.width ?? 160), 0) + (props.selectionMode !== "none" ? 44 : 0) + (props.renderExpanded ? 36 : 0);
      const columnCount = ordered.value.length + (props.selectionMode !== "none" ? 1 : 0) + (props.renderExpanded ? 1 : 0);
      const expandedDetailRows = grouped.value ? (props.renderExpanded ? grouped.value.reduce((sum, [group, entries]) => sum + (activeGroups.value.includes(group) ? entries.filter((entry) => activeExpanded.value.includes(props.rowKey(entry.row, entry.index))).length : 0), 0) : 0) : (props.renderExpanded ? pageEntries.value.filter(isExpandedEntry).length : 0); const rowCount = total.value + headerRows.value + (grouped.value?.length ?? 0) + expandedDetailRows;
      const rows = bodyRows();
      const header = h("div", { class: "ax-grid__header", role: "row", "aria-rowindex": props.caption ? 2 : 1 }, [
        props.selectionMode !== "none" ? h("div", { role: "columnheader", class: "ax-grid__select ax-grid__cell--pinned", style: leadingCellStyle(0) }) : null,
        props.renderExpanded ? h("div", { role: "columnheader", class: "ax-grid__select ax-grid__cell--pinned", style: leadingCellStyle(props.selectionMode !== "none" ? 44 : 0) }) : null,
        ...ordered.value.map((column) => { const sort = activeSort.value.find((entry) => entry.key === column.key); const sortable = column.sortable ?? true; return h("div", { key: column.key, role: "columnheader", "aria-sort": sort ? sort.direction === "asc" ? "ascending" : "descending" : undefined, class: ["ax-grid__header-cell", column.pinned && "ax-grid__cell--pinned"], style: cellStyle(column), draggable: column.movable !== false, onDragstart: (event: DragEvent) => { if (column.movable === false) return; draggingKey.value = column.key; event.dataTransfer?.setData("text/plain", column.key); }, onDragover: (event: Event) => { if (draggingKey.value) event.preventDefault(); }, onDrop: (event: DragEvent) => { event.preventDefault(); const source = event.dataTransfer?.getData("text/plain") || draggingKey.value; if (source) reorder(source, column.key); draggingKey.value = null; }, onDragend: () => { draggingKey.value = null; } }, [
          h("button", { type: "button", class: "ax-grid__sort", disabled: !sortable, onClick: (event: MouseEvent) => { if (sortable) updateSort(column.key, event.shiftKey); }, onKeydown: (event: KeyboardEvent) => moveColumn(column, event) }, [h("span", column.header), sort ? h(AxiomIcon, { name: sort.direction === "asc" ? "arrow-up" : "arrow-down", size: 13 }) : null]),
          column.filterable ? h("input", { class: "ax-grid__filter", "aria-label": "筛选 " + column.header, placeholder: "筛选", value: activeFilters.value[column.key] ?? "", onInput: (event: Event) => updateFilters(column.key, (event.target as HTMLInputElement).value) }) : null,
          h("span", { role: "separator", "aria-orientation": "vertical", "aria-label": "调整 " + column.header + " 列宽", "aria-valuenow": activeWidths.value[column.key] ?? column.width ?? 160, "aria-valuemin": column.minWidth ?? 64, "aria-valuemax": column.maxWidth ?? 640, tabindex: 0, class: "ax-grid__resize", onPointerdown: (event: PointerEvent) => resizeStart(column, event), onKeydown: (event: KeyboardEvent) => resizeKey(column, event) }),
        ]); }),
      ]);
      const body = canVirtualize.value ? h("div", { class: "ax-grid__viewport", role: "rowgroup", style: { height: props.height + "px" }, onScroll: (event: Event) => { scrollTop.value = (event.currentTarget as HTMLElement).scrollTop; } }, [h("div", { class: "ax-grid__spacer", style: { height: pageEntries.value.length * rowHeightValue.value + "px" } }, [h("div", { class: "ax-grid__window", style: { transform: "translateY(" + windowStart.value * rowHeightValue.value + "px)" } }, rows)])]) : h("div", { class: "ax-grid__body", role: "rowgroup" }, rows);
      return h("div", { ref: root, class: ["ax-grid", props.density === "compact" && "ax-grid--compact", canVirtualize.value && "ax-grid--virtual", props.className], role: "grid", "aria-label": props.label, "aria-rowcount": rowCount, "aria-colcount": columnCount, "aria-busy": props.loading || undefined, style: { "--ax-grid-columns": template.value } }, [
        props.caption ? h("div", { class: "ax-grid__caption", role: "row" }, [h("div", { role: "columnheader", style: { gridColumn: "1 / -1" } }, props.caption)]) : null,
        h("div", { class: "ax-grid__toolbar" }, [
          props.selectionMode === "multiple" ? h("label", { class: "ax-grid__bulk-select" }, [h("input", { ref: selectAll, type: "checkbox", checked: allSelected.value, onChange: toggleAll }), " 选择当前筛选结果"]) : null,
          activeSelected.value.length ? h("span", { class: "ax-grid__selection-count" }, "已选 " + activeSelected.value.length + " 项") : null,
          props.batchActions?.(activeSelected.value, selectedRows.value, () => commitSelection([])),
          h("details", { class: "ax-grid__columns" }, [h("summary", "列显示"), h("div", { role: "group", "aria-label": "显示或隐藏列" }, props.columns.map((column) => h("label", { key: column.key }, [h("input", { type: "checkbox", checked: !hidden.value.includes(column.key), onChange: (event: Event) => updateHidden(column.key, (event.target as HTMLInputElement).checked) }), column.header]))) ]),
        ]),
        h("div", { class: "ax-grid__canvas" }, [h("div", { class: "ax-grid__scroll", style: { minWidth: widthTotal + "px" } }, [header, body])]),
        props.pagination ? h("nav", { class: "ax-grid__pagination", "aria-label": "表格分页" }, [
          h("span", { class: "ax-grid__numeric" }, "共 " + total.value + " 条 · 第 " + safePage.value + " / " + pageCount.value + " 页" + (props.pagination.server ? " · 服务端" : "")),
          h("label", null, ["每页 ", h("select", { value: pageSize.value, "aria-label": "每页条数", onChange: (event: Event) => changePageSize(Number((event.target as HTMLSelectElement).value)) }, (props.pagination.pageSizeOptions ?? [10, 20, 50, 100]).map((size) => h("option", { key: size, value: size }, size)))]),
          h("button", { type: "button", disabled: safePage.value <= 1 || props.loading, onClick: () => changePage(safePage.value - 1) }, "上一页"),
          h("button", { type: "button", disabled: safePage.value >= pageCount.value || props.loading, onClick: () => changePage(safePage.value + 1) }, "下一页"),
        ]) : null,
      ]);
    };
  },
});

