/**
 * @file advanced-grid.tsx
 * @author zhaoxiaowei
 * @date 2026/12/16
 * @responsibility 提供可排序、筛选、分组、调整列、分页、选择及虚拟滚动的受控数据网格。
 */
import { useEffect, useMemo, useRef, useState, type CSSProperties, type DragEvent, type KeyboardEvent, type PointerEvent, type ReactNode } from "react";
import { Icon } from "./basics.js";
import { cx } from "./utils.js";

export type GridSortDirection = "asc" | "desc";
export interface GridSort { key: string; direction: GridSortDirection; }
export interface DataGridColumn<T> {
  key: string;
  header: ReactNode;
  /** 索引始终指向传入的原始 rows，排序、筛选与分页不会改变它。 */
  accessor?: (row: T, index: number) => unknown;
  cell?: (row: T, index: number) => ReactNode;
  width?: number;
  minWidth?: number;
  maxWidth?: number;
  sortable?: boolean;
  filterable?: boolean;
  filter?: (row: T, query: string) => boolean;
  movable?: boolean;
  align?: "start" | "center" | "end";
  pinned?: "left" | "right";
}
export interface DataGridPagination {
  page?: number;
  defaultPage?: number;
  pageSize?: number;
  defaultPageSize?: number;
  pageSizeOptions?: readonly number[];
  total?: number;
  server?: boolean;
  onPageChange?: (page: number) => void;
  onPageSizeChange?: (pageSize: number) => void;
}
export interface DataGridProps<T> {
  rows: readonly T[];
  columns: readonly DataGridColumn<T>[];
  rowKey: (row: T, index: number) => string;
  label?: string;
  caption?: string;
  density?: "compact" | "comfortable";
  virtualized?: boolean;
  height?: number;
  rowHeight?: number;
  overscan?: number;
  sort?: readonly GridSort[];
  defaultSort?: readonly GridSort[];
  onSortChange?: (sort: GridSort[]) => void;
  multiSort?: boolean;
  filters?: Readonly<Record<string, string>>;
  defaultFilters?: Readonly<Record<string, string>>;
  onFiltersChange?: (filters: Record<string, string>) => void;
  visibleColumns?: readonly string[];
  defaultHidden?: readonly string[];
  onVisibleColumnsChange?: (keys: string[]) => void;
  widths?: Readonly<Record<string, number>>;
  defaultWidths?: Readonly<Record<string, number>>;
  onWidthsChange?: (widths: Record<string, number>) => void;
  columnOrder?: readonly string[];
  defaultColumnOrder?: readonly string[];
  onColumnOrderChange?: (order: string[]) => void;
  groupBy?: string;
  expandedGroups?: readonly string[];
  defaultExpandedGroups?: readonly string[];
  onExpandedGroupsChange?: (keys: string[]) => void;
  expandedRowKeys?: readonly string[];
  defaultExpandedRowKeys?: readonly string[];
  onExpandedRowKeysChange?: (keys: string[]) => void;
  renderExpanded?: (row: T, index: number) => ReactNode;
  selectionMode?: "none" | "single" | "multiple";
  selectedKeys?: readonly string[];
  defaultSelectedKeys?: readonly string[];
  onSelectionChange?: (keys: string[], rows: T[]) => void;
  batchActions?: (keys: readonly string[], rows: readonly T[], clear: () => void) => ReactNode;
  pagination?: DataGridPagination;
  loading?: boolean;
  error?: ReactNode;
  onRetry?: () => void;
  empty?: ReactNode;
  className?: string;
  onRowClick?: (row: T, index: number) => void;
}

const valueOf = <T,>(row: T, column: DataGridColumn<T>, index: number): unknown => column.accessor ? column.accessor(row, index) : (row as Record<string, unknown>)[column.key];
const textOf = (value: unknown) => value == null ? "" : typeof value === "object" ? JSON.stringify(value) : String(value);
const compareValues = (a: unknown, b: unknown) => {
  if (a == null && b == null) return 0;
  if (a == null) return 1;
  if (b == null) return -1;
  if (typeof a === "number" && typeof b === "number") return a - b;
  return textOf(a).localeCompare(textOf(b), "zh-CN", { numeric: true, sensitivity: "base" });
};
const pageSlice = <T,>(rows: readonly T[], page: number, size: number, enabled: boolean) => enabled ? rows.slice((page - 1) * size, page * size) : rows;
interface IndexedRow<T> { row: T; sourceIndex: number; }

/** 纯客户端排序和筛选与 server 模式互斥；server 模式只展示调用方传入的当前页并报告交互意图。 */
export function DataGrid<T>({ rows, columns, rowKey, label = "数据表格", caption, density = "comfortable", virtualized = false, height = 320, rowHeight, overscan = 4, sort, defaultSort = [], onSortChange, multiSort = false, filters, defaultFilters = {}, onFiltersChange, visibleColumns, defaultHidden = [], onVisibleColumnsChange, widths, defaultWidths = {}, onWidthsChange, columnOrder, defaultColumnOrder, onColumnOrderChange, groupBy, expandedGroups, defaultExpandedGroups = [], onExpandedGroupsChange, expandedRowKeys, defaultExpandedRowKeys = [], onExpandedRowKeysChange, renderExpanded, selectionMode = "none", selectedKeys, defaultSelectedKeys = [], onSelectionChange, batchActions, pagination, loading = false, error, onRetry, empty = "暂无数据", className, onRowClick }: DataGridProps<T>) {
  const [innerSort, setInnerSort] = useState<GridSort[]>([...defaultSort]);
  const activeSort = sort === undefined ? innerSort : [...sort];
  const [innerFilters, setInnerFilters] = useState<Record<string, string>>({ ...defaultFilters });
  const activeFilters = filters === undefined ? innerFilters : { ...filters };
  const allKeys = columns.map((column) => column.key);
  const [innerHidden, setInnerHidden] = useState<string[]>(() => visibleColumns === undefined ? [...defaultHidden] : []);
  const hidden = visibleColumns === undefined ? innerHidden : allKeys.filter((key) => !visibleColumns.includes(key));
  const [innerWidths, setInnerWidths] = useState<Record<string, number>>({ ...defaultWidths });
  const activeWidths = widths === undefined ? innerWidths : { ...widths };
  const [innerOrder, setInnerOrder] = useState<string[]>(() => [...(defaultColumnOrder ?? allKeys)]);
  const [innerGroups, setInnerGroups] = useState<string[]>([...defaultExpandedGroups]);
  const activeGroups = expandedGroups === undefined ? innerGroups : [...expandedGroups];
  const [innerExpanded, setInnerExpanded] = useState<string[]>([...defaultExpandedRowKeys]);
  const activeExpanded = expandedRowKeys === undefined ? innerExpanded : [...expandedRowKeys];
  const [innerSelected, setInnerSelected] = useState<string[]>([...defaultSelectedKeys]);
  const activeSelected = selectedKeys === undefined ? innerSelected : [...selectedKeys];
  const [innerPage, setInnerPage] = useState(pagination?.defaultPage ?? 1);
  const page = pagination?.page ?? innerPage;
  const [innerPageSize, setInnerPageSize] = useState(pagination?.defaultPageSize ?? 10);
  const pageSize = pagination?.pageSize ?? innerPageSize;
  const [scrollTop, setScrollTop] = useState(0);
  const [draggingKey, setDraggingKey] = useState<string | null>(null);
  const viewport = useRef<HTMLDivElement>(null);
  const selectAll = useRef<HTMLInputElement>(null);
  const server = Boolean(pagination?.server);
  const ordered = useMemo(() => {
    const base = (columnOrder ?? innerOrder).filter((key) => allKeys.includes(key));
    const rest = allKeys.filter((key) => !base.includes(key));
    const keys = [...base, ...rest].filter((key) => !hidden.includes(key));
    const left = keys.filter((key) => columns.find((column) => column.key === key)?.pinned === "left");
    const right = keys.filter((key) => columns.find((column) => column.key === key)?.pinned === "right");
    return [...left, ...keys.filter((key) => !left.includes(key) && !right.includes(key)), ...right].map((key) => columns.find((column) => column.key === key)).filter((column): column is DataGridColumn<T> => Boolean(column));
  }, [columns, allKeys.join("|"), columnOrder, innerOrder, hidden.join("|")]);
  const filteredSorted = useMemo<IndexedRow<T>[]>(() => {
    const source = rows.map((row, sourceIndex) => ({ row, sourceIndex }));
    if (server) return source;
    let result = source;
    for (const column of columns) {
      const query = activeFilters[column.key]?.trim();
      if (!query) continue;
      result = result.filter(({ row, sourceIndex }) => column.filter ? column.filter(row, query) : textOf(valueOf(row, column, sourceIndex)).toLowerCase().includes(query.toLowerCase()));
    }
    if (activeSort.length) result.sort((a, b) => {
      for (const entry of activeSort) {
        const column = columns.find((candidate) => candidate.key === entry.key);
        if (!column) continue;
        const delta = compareValues(valueOf(a.row, column, a.sourceIndex), valueOf(b.row, column, b.sourceIndex));
        if (delta) return entry.direction === "asc" ? delta : -delta;
      }
      return a.sourceIndex - b.sourceIndex;
    });
    return result;
  }, [rows, columns, activeFilters, activeSort, server]);
  const total = server ? pagination?.total ?? rows.length : filteredSorted.length;
  const safePageSize = Math.max(1, pageSize);
  const pageCount = Math.max(1, Math.ceil(total / safePageSize));
  const safePage = Math.min(Math.max(1, page), pageCount);
  const pageEntries = server ? filteredSorted : pageSlice(filteredSorted, safePage, safePageSize, Boolean(pagination));
  const rowHeightPx = rowHeight ?? (density === "compact" ? 32 : 40);
  const canVirtualize = virtualized && !groupBy && !renderExpanded && !loading && !error;
  const windowCount = Math.ceil(height / rowHeightPx) + overscan * 2;
  const windowStart = canVirtualize ? Math.max(0, Math.floor(scrollTop / rowHeightPx) - overscan) : 0;
  const windowEnd = canVirtualize ? Math.min(pageEntries.length, windowStart + windowCount) : pageEntries.length;
  const selectedRows = rows.filter((row, index) => activeSelected.includes(rowKey(row, index)));

  const updateSort = (key: string, additive: boolean) => {
    const existing = activeSort.find((entry) => entry.key === key);
    const nextDirection: GridSortDirection | null = existing?.direction === "asc" ? "desc" : existing?.direction === "desc" ? null : "asc";
    let next = additive && multiSort ? activeSort.filter((entry) => entry.key !== key) : [];
    if (nextDirection) next = [...next, { key, direction: nextDirection }];
    if (sort === undefined) setInnerSort(next);
    onSortChange?.(next);
  };
  const updateFilters = (key: string, value: string) => {
    const next = { ...activeFilters };
    if (value) next[key] = value; else delete next[key];
    if (filters === undefined) setInnerFilters(next);
    onFiltersChange?.(next);
  };
  const updateHidden = (key: string, show: boolean) => {
    const next = show ? hidden.filter((item) => item !== key) : [...hidden, key];
    if (visibleColumns === undefined) setInnerHidden(next);
    onVisibleColumnsChange?.(allKeys.filter((item) => !next.includes(item)));
  };
  const updateWidth = (column: DataGridColumn<T>, width: number) => {
    const bounded = Math.max(column.minWidth ?? 64, Math.min(column.maxWidth ?? 640, Math.round(width)));
    const next = { ...activeWidths, [column.key]: bounded };
    if (widths === undefined) setInnerWidths(next);
    onWidthsChange?.(next);
  };
  const resize = (column: DataGridColumn<T>, event: PointerEvent<HTMLSpanElement>) => {
    event.preventDefault(); event.stopPropagation();
    const startX = event.clientX; const start = activeWidths[column.key] ?? column.width ?? 160;
    const move = (moveEvent: globalThis.PointerEvent) => updateWidth(column, start + moveEvent.clientX - startX);
    const stop = () => { window.removeEventListener("pointermove", move); window.removeEventListener("pointerup", stop); };
    window.addEventListener("pointermove", move); window.addEventListener("pointerup", stop);
  };
  const resizeByKey = (column: DataGridColumn<T>, event: KeyboardEvent<HTMLSpanElement>) => {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault(); event.stopPropagation(); updateWidth(column, (activeWidths[column.key] ?? column.width ?? 160) + (event.key === "ArrowRight" ? 12 : -12));
  };
  const reorder = (source: string, target: string) => {
    if (source === target || columns.find((column) => column.key === source)?.movable === false) return;
    const displayed = ordered.map((column) => column.key);
    const sourcePosition = displayed.indexOf(source); const targetPosition = displayed.indexOf(target);
    if (sourcePosition < 0 || targetPosition < 0) return;
    const current = displayed.filter((key) => key !== source);
    const at = current.indexOf(target); if (at < 0) return;
    current.splice(sourcePosition < targetPosition ? at + 1 : at, 0, source);
    const base = columnOrder ?? innerOrder;
    const next = [...current, ...base.filter((key) => allKeys.includes(key) && !current.includes(key))];
    if (columnOrder === undefined) setInnerOrder(next);
    onColumnOrderChange?.(next);
  };
  const moveColumn = (column: DataGridColumn<T>, event: KeyboardEvent<HTMLButtonElement>) => {
    if (!event.altKey || (event.key !== "ArrowLeft" && event.key !== "ArrowRight")) return;
    const current = ordered.map((item) => item.key); const index = current.indexOf(column.key); const target = current[index + (event.key === "ArrowLeft" ? -1 : 1)];
    if (target) { event.preventDefault(); reorder(column.key, target); }
  };
  const toggleGroup = (key: string) => {
    const next = activeGroups.includes(key) ? activeGroups.filter((item) => item !== key) : [...activeGroups, key];
    if (expandedGroups === undefined) setInnerGroups(next);
    onExpandedGroupsChange?.(next);
  };
  const toggleExpanded = (key: string) => {
    const next = activeExpanded.includes(key) ? activeExpanded.filter((item) => item !== key) : [...activeExpanded, key];
    if (expandedRowKeys === undefined) setInnerExpanded(next);
    onExpandedRowKeysChange?.(next);
  };
  const commitSelection = (keys: string[]) => {
    const nextRows = rows.filter((row, index) => keys.includes(rowKey(row, index)));
    if (selectedKeys === undefined) setInnerSelected(keys);
    onSelectionChange?.(keys, nextRows);
  };
  const toggleRow = (key: string) => {
    if (selectionMode === "none") return;
    commitSelection(selectionMode === "single" ? [key] : activeSelected.includes(key) ? activeSelected.filter((item) => item !== key) : [...activeSelected, key]);
  };
  const visibleRowKeys = filteredSorted.map(({ row, sourceIndex }) => rowKey(row, sourceIndex));
  const allPageSelected = visibleRowKeys.length > 0 && visibleRowKeys.every((key) => activeSelected.includes(key));
  const somePageSelected = visibleRowKeys.some((key) => activeSelected.includes(key));
  useEffect(() => { if (selectAll.current) selectAll.current.indeterminate = somePageSelected && !allPageSelected; }, [somePageSelected, allPageSelected]);
  const toggleAll = () => commitSelection(allPageSelected ? activeSelected.filter((key) => !visibleRowKeys.includes(key)) : [...new Set([...activeSelected, ...visibleRowKeys])]);
  const clearSelection = () => commitSelection([]);
  const changePage = (next: number) => { const bounded = Math.min(Math.max(1, next), pageCount); if (pagination?.page === undefined) setInnerPage(bounded); pagination?.onPageChange?.(bounded); };
  const changePageSize = (next: number) => { if (pagination?.pageSize === undefined) setInnerPageSize(next); if (pagination?.page === undefined) setInnerPage(1); else if (safePage !== 1) pagination.onPageChange?.(1); pagination?.onPageSizeChange?.(next); };
  const grouped = useMemo(() => {
    if (!groupBy) return null;
    const column = columns.find((item) => item.key === groupBy); if (!column) return null;
    const map = new Map<string, Array<{ row: T; index: number }>>();
    pageEntries.forEach(({ row, sourceIndex }) => { const key = textOf(valueOf(row, column, sourceIndex)) || "未分组"; const list = map.get(key) ?? []; list.push({ row, index: sourceIndex }); map.set(key, list); });
    return [...map.entries()];
  }, [groupBy, columns, pageEntries]);
  const leadingWidth = (selectionMode !== "none" ? 44 : 0) + (renderExpanded ? 36 : 0);
  const offsetFor = (column: DataGridColumn<T>) => {
    if (column.pinned === "left") return leadingWidth + ordered.filter((item) => item.pinned === "left" && ordered.indexOf(item) < ordered.indexOf(column)).reduce((sum, item) => sum + (activeWidths[item.key] ?? item.width ?? 160), 0) + "px";
    if (column.pinned === "right") return ordered.filter((item) => item.pinned === "right" && ordered.indexOf(item) > ordered.indexOf(column)).reduce((sum, item) => sum + (activeWidths[item.key] ?? item.width ?? 160), 0) + "px";
    return undefined;
  };
  const template = (selectionMode !== "none" ? "44px " : "") + (renderExpanded ? "36px " : "") + ordered.map((column) => (activeWidths[column.key] ?? column.width ?? 160) + "px").join(" ");
  const gridStyle = { "--ax-grid-columns": template } as CSSProperties;
  const cellStyle = (column: DataGridColumn<T>): CSSProperties => ({ width: activeWidths[column.key] ?? column.width ?? 160, minWidth: activeWidths[column.key] ?? column.width ?? 160, justifyContent: column.align === "end" ? "flex-end" : column.align === "center" ? "center" : "flex-start", ...(column.pinned ? { position: "sticky", [column.pinned]: offsetFor(column) } : {}) });
  const leadingCellStyle = (offset: number): CSSProperties => ({ position: "sticky", left: offset });
  const renderCell = (column: DataGridColumn<T>, row: T, index: number) => column.cell ? column.cell(row, index) : textOf(valueOf(row, column, index));
  const headerRows = caption ? 2 : 1;
  const renderRow = ({ row, sourceIndex }: IndexedRow<T>, displayIndex: number, ariaIndex = displayIndex) => {
    const key = rowKey(row, sourceIndex); const expanded = activeExpanded.includes(key) && Boolean(renderExpanded);
    return [
      <div key={key} role="row" aria-rowindex={headerRows + ariaIndex + 1} aria-selected={selectionMode !== "none" ? activeSelected.includes(key) : undefined} tabIndex={0} className="ax-grid__row" style={{ height: rowHeightPx }} data-row={displayIndex} onClick={() => onRowClick?.(row, sourceIndex)} onKeyDown={(event) => { if (event.key === "ArrowDown" || event.key === "ArrowUp") { event.preventDefault(); const next = event.key === "ArrowDown" ? displayIndex + 1 : displayIndex - 1; viewport.current?.querySelector<HTMLElement>('[data-row="' + next + '"]')?.focus(); } else if (event.key === " " && selectionMode !== "none" && event.target === event.currentTarget) { event.preventDefault(); toggleRow(key); } }}>
        {selectionMode !== "none" ? <div role="gridcell" className="ax-grid__cell ax-grid__select ax-grid__cell--pinned" style={leadingCellStyle(0)}><input type={selectionMode === "single" ? "radio" : "checkbox"} aria-label={"选择 " + key} checked={activeSelected.includes(key)} onClick={(event) => event.stopPropagation()} onChange={() => toggleRow(key)} /></div> : null}
        {renderExpanded ? <div role="gridcell" className="ax-grid__cell ax-grid__select ax-grid__cell--pinned" style={leadingCellStyle(selectionMode !== "none" ? 44 : 0)}><button type="button" className="ax-grid__icon-button" aria-label={(expanded ? "折叠" : "展开") + "详情"} aria-expanded={expanded} onClick={(event) => { event.stopPropagation(); toggleExpanded(key); }}><Icon name={expanded ? "chevron-down" : "chevron-right"} size={15} /></button></div> : null}
        {ordered.map((column) => <div key={column.key} role="gridcell" className={cx("ax-grid__cell", column.pinned && "ax-grid__cell--pinned")} style={cellStyle(column)}>{renderCell(column, row, sourceIndex)}</div>)}
      </div>,
      expanded ? <div key={key + "-details"} role="row" aria-rowindex={headerRows + ariaIndex + 2} className="ax-grid__details"><div role="gridcell" style={{ gridColumn: "1 / -1" }}>{renderExpanded?.(row, sourceIndex)}</div></div> : null,
    ];
  };
  const bodyRows: ReactNode[] = [];
  const isExpandedEntry = ({ row, sourceIndex }: IndexedRow<T>) => Boolean(renderExpanded) && activeExpanded.includes(rowKey(row, sourceIndex));
  if (!loading && !error && pageEntries.length) {
    if (grouped) {
      let displayIndex = 0; let ariaIndex = 0;
      for (const [group, entries] of grouped) {
        const open = activeGroups.includes(group);
        bodyRows.push(<div key={"group-" + group} role="row" aria-rowindex={headerRows + ariaIndex + 1} className="ax-grid__group"><div role="gridcell" style={{ gridColumn: "1 / -1" }}><button type="button" className="ax-grid__group-toggle" aria-expanded={open} onClick={() => toggleGroup(group)}><Icon name={open ? "chevron-down" : "chevron-right"} size={15} /><strong>{group}</strong><span>{entries.length} 项</span></button></div></div>);
        ariaIndex += 1;
        if (open) for (const entry of entries) { const indexed = { row: entry.row, sourceIndex: entry.index }; const expanded = isExpandedEntry(indexed); bodyRows.push(...renderRow(indexed, displayIndex++, ariaIndex)); ariaIndex += expanded ? 2 : 1; }
      }
    } else {
      const rowOffsets: number[] = []; let logicalIndex = 0;
      for (const entry of pageEntries) { rowOffsets.push(logicalIndex); logicalIndex += isExpandedEntry(entry) ? 2 : 1; }
      for (let index = windowStart; index < windowEnd; index += 1) { const entry = pageEntries[index]; if (entry !== undefined) bodyRows.push(...renderRow(entry, index, rowOffsets[index] ?? index)); }
    }
  }
  const widthTotal = ordered.reduce((sum, column) => sum + (activeWidths[column.key] ?? column.width ?? 160), 0) + (selectionMode !== "none" ? 44 : 0) + (renderExpanded ? 36 : 0);
  const columnCount = ordered.length + (selectionMode !== "none" ? 1 : 0) + (renderExpanded ? 1 : 0);
  const expandedDetailRows = grouped
    ? (renderExpanded ? grouped.reduce((sum, [group, entries]) => sum + (activeGroups.includes(group) ? entries.filter((entry) => activeExpanded.includes(rowKey(entry.row, entry.index))).length : 0), 0) : 0)
    : (renderExpanded ? pageEntries.filter(isExpandedEntry).length : 0);
  const rowCount = total + headerRows + (grouped?.length ?? 0) + expandedDetailRows;
  return (
    <div className={cx("ax-grid", density === "compact" && "ax-grid--compact", canVirtualize && "ax-grid--virtual", className)} role="grid" aria-label={label} aria-rowcount={rowCount} aria-colcount={columnCount} aria-busy={loading || undefined} style={gridStyle}>
      {caption ? <div className="ax-grid__caption" role="row"><div role="columnheader" style={{ gridColumn: "1 / -1" }}>{caption}</div></div> : null}
      <div className="ax-grid__toolbar">
        {selectionMode === "multiple" ? <label className="ax-grid__bulk-select"><input ref={selectAll} type="checkbox" checked={allPageSelected} onChange={toggleAll} /> 选择当前筛选结果</label> : null}
        {activeSelected.length ? <span className="ax-grid__selection-count">已选 {activeSelected.length} 项</span> : null}
        {batchActions?.(activeSelected, selectedRows, clearSelection)}
        <details className="ax-grid__columns"><summary>列显示</summary><div role="group" aria-label="显示或隐藏列">{columns.map((column) => <label key={column.key}><input type="checkbox" checked={!hidden.includes(column.key)} onChange={(event) => updateHidden(column.key, event.target.checked)} />{column.header}</label>)}</div></details>
      </div>
      <div className="ax-grid__canvas"><div className="ax-grid__scroll" style={{ minWidth: widthTotal }}>
        <div className="ax-grid__header" role="row" aria-rowindex={caption ? 2 : 1}>{selectionMode !== "none" ? <div role="columnheader" className="ax-grid__select ax-grid__cell--pinned" style={leadingCellStyle(0)} /> : null}{renderExpanded ? <div role="columnheader" className="ax-grid__select ax-grid__cell--pinned" style={leadingCellStyle(selectionMode !== "none" ? 44 : 0)} /> : null}{ordered.map((column) => {
          const sortEntry = activeSort.find((entry) => entry.key === column.key); const sortable = column.sortable ?? Boolean(column.accessor || column.key);
          return <div key={column.key} role="columnheader" aria-sort={sortEntry ? sortEntry.direction === "asc" ? "ascending" : "descending" : undefined} className={cx("ax-grid__header-cell", column.pinned && "ax-grid__cell--pinned")} style={cellStyle(column)} draggable={column.movable !== false} onDragStart={(event: DragEvent<HTMLDivElement>) => { if (column.movable === false) return; setDraggingKey(column.key); event.dataTransfer.setData("text/plain", column.key); event.dataTransfer.effectAllowed = "move"; }} onDragOver={(event) => { if (draggingKey) event.preventDefault(); }} onDrop={(event) => { event.preventDefault(); const source = event.dataTransfer.getData("text/plain") || draggingKey; if (source) reorder(source, column.key); setDraggingKey(null); }} onDragEnd={() => setDraggingKey(null)}>
            <button type="button" className="ax-grid__sort" disabled={!sortable} onClick={(event) => { if (sortable) updateSort(column.key, event.shiftKey); }} onKeyDown={(event) => moveColumn(column, event)}><span>{column.header}</span>{sortEntry ? <Icon name={sortEntry.direction === "asc" ? "arrow-up" : "arrow-down"} size={13} /> : null}</button>
            {column.filterable ? <input className="ax-grid__filter" aria-label={"筛选 " + textOf(column.header)} placeholder="筛选" value={activeFilters[column.key] ?? ""} onChange={(event) => updateFilters(column.key, event.target.value)} /> : null}
            <span role="separator" aria-orientation="vertical" aria-label={"调整 " + textOf(column.header) + " 列宽"} aria-valuenow={activeWidths[column.key] ?? column.width ?? 160} aria-valuemin={column.minWidth ?? 64} aria-valuemax={column.maxWidth ?? 640} tabIndex={0} className="ax-grid__resize" onPointerDown={(event) => resize(column, event)} onKeyDown={(event) => resizeByKey(column, event)} />
          </div>;
        })}</div>
        {canVirtualize ? <div ref={viewport} className="ax-grid__viewport" role="rowgroup" style={{ height }} onScroll={(event) => setScrollTop(event.currentTarget.scrollTop)}><div className="ax-grid__spacer" style={{ height: pageEntries.length * rowHeightPx }}><div className="ax-grid__window" style={{ transform: "translateY(" + windowStart * rowHeightPx + "px)" }}>{bodyRows}</div></div></div> : <div ref={viewport} className="ax-grid__body" role="rowgroup">{loading ? <div className="ax-grid__state" role="status">正在加载数据…</div> : error ? <div className="ax-grid__state ax-grid__state--error" role="alert"><span>{error}</span>{onRetry ? <button type="button" onClick={onRetry}>重试</button> : null}</div> : bodyRows.length ? bodyRows : <div className="ax-grid__state" role="status">{empty}</div>}</div>}
      </div></div>
      {pagination ? <nav className="ax-grid__pagination" aria-label="表格分页"><span className="ax-grid__numeric">共 {total} 条 · 第 {safePage} / {pageCount} 页{server ? " · 服务端" : ""}</span><label>每页 <select value={pageSize} onChange={(event) => changePageSize(Number(event.target.value))} aria-label="每页条数">{(pagination.pageSizeOptions ?? [10, 20, 50, 100]).map((size) => <option key={size} value={size}>{size}</option>)}</select></label><button type="button" disabled={safePage <= 1 || loading} onClick={() => changePage(safePage - 1)}>上一页</button><button type="button" disabled={safePage >= pageCount || loading} onClick={() => changePage(safePage + 1)}>下一页</button></nav> : null}
    </div>
  );
}

