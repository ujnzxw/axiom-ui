/**
 * @file layout.tsx
 * @author zhaoxiaowei
 * @date 2026/12/15
 * @responsibility Compose application shells, navigation and responsive layout primitives.
 */
import { useRef, type HTMLAttributes, type ReactNode } from "react";
import { Button, Icon, IconButton } from "./basics.js";
import { cx } from "./utils.js";

export function AppShell({ className, ...props }: HTMLAttributes<HTMLDivElement>) { return <div className={cx("ax-app-shell", className)} {...props} />; }
export function Sidebar({ className, ...props }: HTMLAttributes<HTMLElement>) { return <aside className={cx("ax-sidebar", className)} {...props} />; }
export function SidebarBrand({ children, className }: { children: ReactNode; className?: string }) { return <div className={cx("ax-sidebar__brand", className)}>{children}</div>; }
export function SidebarSection({ className, ...props }: HTMLAttributes<HTMLDivElement>) { return <div className={cx("ax-sidebar__section", className)} {...props} />; }
export function SidebarSpacer() { return <div className="ax-sidebar__spacer" />; }
export function Header({ className, ...props }: HTMLAttributes<HTMLElement>) { return <header className={cx("ax-header", className)} {...props} />; }
export function Toolbar({ className, ...props }: HTMLAttributes<HTMLDivElement>) { return <div role="toolbar" className={cx("ax-toolbar", className)} {...props} />; }

export interface NavItem { id: string; label: ReactNode; href?: string; icon?: Parameters<typeof Icon>[0]["name"]; active?: boolean; onSelect?: () => void; }
export function Nav({ items, label = "主导航", className }: { items: NavItem[]; label?: string; className?: string }) {
  return <nav aria-label={label} className={cx("ax-nav", className)}>{items.map((item) => item.href ? <a key={item.id} href={item.href} className="ax-nav-item" aria-current={item.active ? "page" : undefined} onClick={item.onSelect}>{item.icon ? <Icon name={item.icon} /> : null}{item.label}</a> : <button key={item.id} type="button" className="ax-nav-item" aria-current={item.active ? "page" : undefined} onClick={item.onSelect}>{item.icon ? <Icon name={item.icon} /> : null}{item.label}</button>)}</nav>;
}

export interface BreadcrumbItem { label: ReactNode; href?: string; }
export function Breadcrumb({ items, label = "面包屑", className }: { items: BreadcrumbItem[]; label?: string; className?: string }) {
  return <nav aria-label={label}><ol className={cx("ax-breadcrumb", className)} style={{ display: "flex", listStyle: "none", padding: 0, margin: 0 }}>{items.map((item, i) => <li key={i}>{item.href ? <a href={item.href}>{item.label}</a> : <span aria-current={i === items.length - 1 ? "page" : undefined}>{item.label}</span>}</li>)}</ol></nav>;
}

export interface TabItem { id: string; label: ReactNode; content?: ReactNode; disabled?: boolean; }
export function Tabs({ items, value, onChange, label = "标签页", className }: { items: TabItem[]; value: string; onChange: (id: string) => void; label?: string; className?: string }) {
  const active = items.find((item) => item.id === value) ?? items[0];
  const refs = useRef<Array<HTMLButtonElement | null>>([]);
  const move = (from: number, direction: 1 | -1 | "first" | "last") => {
    const count = items.length;
    let next = direction === "first" ? 0 : direction === "last" ? count - 1 : (from + direction + count) % count;
    for (let attempts = 0; attempts < count && items[next]?.disabled; attempts += 1) next = direction === "first" || direction === "last" ? (next + 1) % count : (next + direction + count) % count;
    const target = items[next];
    if (!target || target.disabled) return;
    onChange(target.id);
    refs.current[next]?.focus();
  };
  return <div className={className}><div role="tablist" aria-label={label} className="ax-tabs">{items.map((item, index) => <button key={item.id} ref={(node) => { refs.current[index] = node; }} type="button" role="tab" id={`tab-${item.id}`} aria-controls={`panel-${item.id}`} aria-selected={item.id === active?.id} aria-disabled={item.disabled || undefined} disabled={item.disabled} tabIndex={item.id === active?.id ? 0 : -1} className="ax-tab" onClick={() => onChange(item.id)} onKeyDown={(event) => { if (event.key === "ArrowRight") { event.preventDefault(); move(index, 1); } else if (event.key === "ArrowLeft") { event.preventDefault(); move(index, -1); } else if (event.key === "Home") { event.preventDefault(); move(index, "first"); } else if (event.key === "End") { event.preventDefault(); move(index, "last"); } }}>{item.label}</button>)}</div>{active?.content ? <div id={`panel-${active.id}`} role="tabpanel" aria-labelledby={`tab-${active.id}`} style={{ paddingTop: "var(--ax-space-4)" }}>{active.content}</div> : null}</div>;
}

export function SegmentedControl<T extends string>({ options, value, onChange, label = "视图", className }: { options: Array<{ value: T; label: ReactNode }>; value: T; onChange: (value: T) => void; label?: string; className?: string }) {
  return <div role="group" aria-label={label} className={cx("ax-segmented", className)}>{options.map((option) => <button key={option.value} type="button" aria-pressed={option.value === value} onClick={() => onChange(option.value)}>{option.label}</button>)}</div>;
}

export function Pagination({ page, pageCount, onChange, label = "分页" }: { page: number; pageCount: number; onChange: (page: number) => void; label?: string }) {
  const safeCount = Math.max(1, pageCount); const safePage = Math.min(Math.max(1, page), safeCount);
  return <nav aria-label={label} className="ax-pagination"><IconButton icon="chevron-left" label="上一页" size="sm" variant="ghost" disabled={safePage <= 1} onClick={() => onChange(safePage - 1)} /><span className="ax-numeric" aria-live="polite">{safePage} / {safeCount}</span><IconButton icon="chevron-right" label="下一页" size="sm" variant="ghost" disabled={safePage >= safeCount} onClick={() => onChange(safePage + 1)} /></nav>;
}

export function SplitPane({ start, children, className, startWidth }: { start: ReactNode; children: ReactNode; className?: string; startWidth?: string }) { return <div className={cx("ax-split-pane", className)} style={startWidth ? ({ "--ax-split-start": startWidth } as React.CSSProperties) : undefined}><div>{start}</div><div className="ax-split-pane__resize" aria-hidden="true" /><main>{children}</main></div>; }

export function Accordion({ items, className }: { items: Array<{ id: string; title: ReactNode; content: ReactNode; open?: boolean }>; className?: string }) {
  return <div className={cx("ax-accordion", className)}>{items.map((item) => <details key={item.id} open={item.open}><summary>{item.title}</summary><div className="ax-accordion__content">{item.content}</div></details>)}</div>;
}

export function ButtonBar({ children }: { children: ReactNode }) { return <div className="ax-cluster">{children}</div>; }
export function PrimaryAction(props: Omit<React.ComponentProps<typeof Button>, "variant">) { return <Button variant="primary" {...props} />; }
