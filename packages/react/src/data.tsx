/**
 * @file data.tsx
 * @author zhaoxiaowei
 * @date 2026/12/15
 * @responsibility Present dense business data through readable, semantic tables and lists.
 */
import type { HTMLAttributes, ReactNode, ThHTMLAttributes, TdHTMLAttributes } from "react";
import { Icon } from "./basics.js";
import { cx, type Tone } from "./utils.js";

export interface DataColumn<T> { key: string; header: ReactNode; cell: (row: T, index: number) => ReactNode; align?: "start" | "center" | "end"; width?: string; }
export interface DataTableProps<T> extends Omit<HTMLAttributes<HTMLDivElement>, "children"> { rows: T[]; columns: DataColumn<T>[]; rowKey: (row: T, index: number) => string; caption: string; empty?: ReactNode; loading?: boolean; compact?: boolean; }
export function DataTable<T>({ rows, columns, rowKey, caption, empty = "暂无数据", loading, compact, className, ...props }: DataTableProps<T>) {
  return <div className={cx("ax-table-wrap", className)} {...props}><table className={cx("ax-table", compact && "ax-table--compact")}><caption className="ax-sr-only">{caption}</caption><thead><tr>{columns.map((col) => <th key={col.key} scope="col" style={{ width: col.width, textAlign: col.align }}>{col.header}</th>)}</tr></thead><tbody>{loading ? <tr><td colSpan={columns.length}><span role="status">正在加载…</span></td></tr> : rows.length ? rows.map((row, index) => <tr key={rowKey(row, index)}>{columns.map((col) => <td key={col.key} style={{ textAlign: col.align }}>{col.cell(row, index)}</td>)}</tr>) : <tr><td colSpan={columns.length} className="ax-text-muted">{empty}</td></tr>}</tbody></table></div>;
}
export function Table({ className, ...props }: HTMLAttributes<HTMLTableElement> & { className?: string }) { return <div className="ax-table-wrap"><table className={cx("ax-table", className)} {...(props as HTMLAttributes<HTMLTableElement>)} /></div>; }
export const TableHead = (props: HTMLAttributes<HTMLTableSectionElement>) => <thead {...props} />;
export const TableBody = (props: HTMLAttributes<HTMLTableSectionElement>) => <tbody {...props} />;
export const TableRow = (props: HTMLAttributes<HTMLTableRowElement>) => <tr {...props} />;
export const TableHeaderCell = (props: ThHTMLAttributes<HTMLTableCellElement>) => <th scope="col" {...props} />;
export const TableCell = (props: TdHTMLAttributes<HTMLTableCellElement>) => <td {...props} />;

export function List({ className, ...props }: HTMLAttributes<HTMLUListElement>) { return <ul className={cx("ax-list", className)} {...props} />; }
export function ListItem({ className, ...props }: HTMLAttributes<HTMLLIElement>) { return <li className={cx("ax-list__item", className)} {...props} />; }
export function DescriptionList({ items, className }: { items: Array<{ label: ReactNode; value: ReactNode }>; className?: string }) { return <dl className={cx("ax-description-list", className)}>{items.map((item, index) => <div key={index} style={{ display: "contents" }}><dt>{item.label}</dt><dd>{item.value}</dd></div>)}</dl>; }
export interface TimelineItemData { id: string; title: ReactNode; detail?: ReactNode; time?: ReactNode; tone?: Tone | "active"; }
export function Timeline({ items, className }: { items: TimelineItemData[]; className?: string }) { return <ol className={cx("ax-timeline", className)}>{items.map((item) => <li key={item.id} className={cx("ax-timeline__item", item.tone && `ax-timeline__item--${item.tone}`)}><div><div>{item.title}</div>{item.detail ? <div className="ax-text-muted">{item.detail}</div> : null}{item.time ? <time className="ax-typography--metadata">{item.time}</time> : null}</div></li>)}</ol>; }
export function CodeBlock({ children, copyable = false, language }: { children: string; copyable?: boolean; language?: string }) { return <pre className="ax-code-block" data-language={language}><code>{children}</code>{copyable ? <span className="ax-sr-only">代码块，可手动选择复制</span> : null}</pre>; }
export function Tree({ items, className }: { items: Array<{ id: string; label: ReactNode; children?: ReactNode; expanded?: boolean }>; className?: string }) { return <ul className={cx("ax-tree", className)} style={{ listStyle: "none", padding: 0, margin: 0 }}>{items.map((item) => <li key={item.id}><details open={item.expanded}><summary className="ax-tree__item">{item.children ? <Icon name="chevron-right" size={14} /> : <span style={{ width: 14 }} />}{item.label}</summary>{item.children ? <div style={{ paddingInlineStart: "var(--ax-space-6)" }}>{item.children}</div> : null}</details></li>)}</ul>; }
