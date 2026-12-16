/**
 * @file react-workspace.tsx
 * @author zhaoxiaowei
 * @date 2026/12/16
 * @responsibility Provide React workspace layout primitives with pointer, keyboard and serialization contracts.
 */
import { useId, useRef, useState, type HTMLAttributes, type KeyboardEvent as ReactKeyboardEvent, type PointerEvent as ReactPointerEvent, type ReactNode } from "react";
import { Icon } from "@ujnzxw/axiom-react";
import { moveFocusIndex, normalizeWorkspaceState, reorderPanels, resizePanelPair, restoreWorkspace, serializeWorkspace, type PanelOrientation, type WorkspacePanel, type WorkspaceState, type WorkspaceTab } from "./core.js";

const cx = (...parts: Array<string | false | undefined>) => parts.filter(Boolean).join(" ");
const stableId = (value: string) => value.replace(/[^a-zA-Z0-9_-]/g, "");
const getSize = (node: HTMLElement, orientation: PanelOrientation) => orientation === "horizontal" ? node.getBoundingClientRect().width : node.getBoundingClientRect().height;
const focusSoon = (node: HTMLElement | null | undefined) => {
  if (!node) return;
  const focus = () => node.focus();
  if (typeof requestAnimationFrame === "function") requestAnimationFrame(focus);
  else queueMicrotask(focus);
};

export interface ResizablePanelProps extends Omit<HTMLAttributes<HTMLDivElement>, "onResize"> {
  defaultSize?: number; minSize?: number; maxSize?: number; orientation?: PanelOrientation; onResize?: (size: number) => void; resizable?: boolean; children: ReactNode; label?: string;
}
/** Standalone panel resize handle; size is caller-local and never persisted automatically. */
export function ResizablePanel({ defaultSize = 280, minSize = 120, maxSize = 720, orientation = "horizontal", onResize, resizable = true, children, label = "调整面板大小", className, ...props }: ResizablePanelProps) {
  const [size, setSize] = useState(Math.min(maxSize, Math.max(minSize, defaultSize)));
  const start = useRef<{ position: number; size: number } | null>(null);
  const clamped = (value: number) => Math.min(maxSize, Math.max(minSize, value));
  const apply = (next: number) => { const value = clamped(next); setSize(value); onResize?.(value); };
  const onPointerDown = (event: ReactPointerEvent<HTMLButtonElement>) => {
    if (!resizable) return;
    event.preventDefault(); event.currentTarget.setPointerCapture?.(event.pointerId);
    start.current = { position: orientation === "horizontal" ? event.clientX : event.clientY, size };
  };
  const onPointerMove = (event: ReactPointerEvent<HTMLButtonElement>) => {
    if (!resizable || !start.current) return;
    const current = orientation === "horizontal" ? event.clientX : event.clientY;
    apply(start.current.size + (current - start.current.position));
  };
  const onKeyDown = (event: ReactKeyboardEvent<HTMLButtonElement>) => {
    const back = orientation === "horizontal" ? "ArrowLeft" : "ArrowUp";
    const forward = orientation === "horizontal" ? "ArrowRight" : "ArrowDown";
    if (event.key === back) { event.preventDefault(); apply(size - (event.shiftKey ? 48 : 16)); }
    if (event.key === forward) { event.preventDefault(); apply(size + (event.shiftKey ? 48 : 16)); }
    if (event.key === "Home") { event.preventDefault(); apply(minSize); }
    if (event.key === "End") { event.preventDefault(); apply(maxSize); }
  };
  return <div className={cx("ax-workspace-resizable", orientation === "vertical" && "ax-workspace-resizable--vertical", className)} style={{ flex: "0 0 " + size + "px" }} {...props}>
    <div className="ax-workspace-resizable__content">{children}</div>
    {resizable ? <button type="button" className="ax-workspace-resizable__handle" role="separator" aria-label={label} aria-orientation={orientation} aria-valuemin={minSize} aria-valuemax={maxSize} aria-valuenow={Math.round(size)} onPointerDown={onPointerDown} onPointerMove={onPointerMove} onPointerUp={(event) => { start.current = null; event.currentTarget.releasePointerCapture?.(event.pointerId); }} onPointerCancel={() => { start.current = null; }} onKeyDown={onKeyDown} /> : null}
  </div>;
}

export interface SplitViewProps extends HTMLAttributes<HTMLDivElement> { orientation?: PanelOrientation; firstSize?: number; minSize?: number; secondMinSize?: number; children: [ReactNode, ReactNode]; label?: string; onResize?: (first: number, second: number) => void; }
/** Two-pane split that supports pointer dragging and arrow-key resizing. */
export function SplitView({ orientation = "horizontal", firstSize = 50, minSize = 24, secondMinSize = 24, children, label = "调整分栏", onResize, className, ...props }: SplitViewProps) {
  const [ratio, setRatio] = useState(Math.min(100 - secondMinSize, Math.max(minSize, firstSize)));
  const drag = useRef<{ position: number; ratio: number } | null>(null);
  const container = useRef<HTMLDivElement>(null);
  const set = (next: number) => { const value = Math.min(100 - secondMinSize, Math.max(minSize, next)); setRatio(value); onResize?.(value, 100 - value); };
  const position = (event: ReactPointerEvent<HTMLButtonElement>) => orientation === "horizontal" ? event.clientX : event.clientY;
  const onMove = (event: ReactPointerEvent<HTMLButtonElement>) => {
    if (!drag.current || !container.current) return;
    const extent = getSize(container.current, orientation);
    if (extent <= 0) return;
    set(drag.current.ratio + ((position(event) - drag.current.position) / extent) * 100);
  };
  const onKey = (event: ReactKeyboardEvent<HTMLButtonElement>) => {
    const step = event.shiftKey ? 10 : 2;
    if (event.key === (orientation === "horizontal" ? "ArrowLeft" : "ArrowUp")) { event.preventDefault(); set(ratio - step); }
    if (event.key === (orientation === "horizontal" ? "ArrowRight" : "ArrowDown")) { event.preventDefault(); set(ratio + step); }
    if (event.key === "Home") { event.preventDefault(); set(minSize); }
    if (event.key === "End") { event.preventDefault(); set(100 - secondMinSize); }
  };
  return <div ref={container} className={cx("ax-split-view", orientation === "vertical" && "ax-split-view--vertical", className)} {...props}>
    <div className="ax-split-view__pane" style={{ flexBasis: ratio + "%" }}>{children[0]}</div>
    <button type="button" className="ax-split-view__handle" role="separator" aria-label={label} aria-orientation={orientation} aria-valuenow={Math.round(ratio)} aria-valuemin={minSize} aria-valuemax={100 - secondMinSize} onPointerDown={(event) => { drag.current = { position: position(event), ratio }; event.currentTarget.setPointerCapture?.(event.pointerId); }} onPointerMove={onMove} onPointerUp={(event) => { drag.current = null; event.currentTarget.releasePointerCapture?.(event.pointerId); }} onPointerCancel={() => { drag.current = null; }} onKeyDown={onKey}><span /></button>
    <div className="ax-split-view__pane" style={{ flexBasis: (100 - ratio) + "%" }}>{children[1]}</div>
  </div>;
}

export interface PanelGroupPanel extends WorkspacePanel { content?: ReactNode; }
export interface PanelGroupProps extends Omit<HTMLAttributes<HTMLDivElement>, "onChange"> { orientation?: PanelOrientation; panels: PanelGroupPanel[]; onChange?: (panels: PanelGroupPanel[]) => void; onReorder?: (from: number, to: number) => void; renderPanel?: (panel: PanelGroupPanel, index: number) => ReactNode; label?: string; }
/** Controlled panel group with resizing, collapse, maximize and optional drag reordering. Size changes are emitted to the owner. */
export function PanelGroup({ orientation = "horizontal", panels, onChange, onReorder, renderPanel, label = "面板组", className, ...props }: PanelGroupProps) {
  const container = useRef<HTMLDivElement>(null);
  const drag = useRef<{ index: number; position: number } | null>(null);
  const panelDrag = useRef<number | null>(null);
  const resize = (index: number, delta: number) => { const measured = container.current ? getSize(container.current, orientation) : 0; const extent = measured > 0 ? measured : panels.reduce((sum, panel) => sum + Math.max(1, panel.size), 0); onChange?.(resizePanelPair(panels, index, delta, extent) as PanelGroupPanel[]); };
  const toggleCollapsed = (index: number) => onChange?.(panels.map((entry, panelIndex) => panelIndex === index ? { ...entry, collapsed: !entry.collapsed, maximized: false } : entry));
  const toggleMaximized = (index: number) => onChange?.(panels.map((entry, panelIndex) => panelIndex === index ? { ...entry, maximized: !entry.maximized, collapsed: false } : entry.maximized ? { ...entry, maximized: false } : entry));
  const movePanel = (from: number, to: number) => { if (from !== to && from >= 0 && to >= 0 && from < panels.length && to < panels.length) onReorder?.(from, to); };
  const position = (event: ReactPointerEvent<HTMLButtonElement>) => orientation === "horizontal" ? event.clientX : event.clientY;
  const maximizedIndex = panels.findIndex((panel) => panel.maximized);
  return <div ref={container} role="group" aria-label={label} className={cx("ax-panel-group", orientation === "vertical" && "ax-panel-group--vertical", className)} {...props}>
    {panels.map((panel, index) => {
      if (maximizedIndex >= 0 && index !== maximizedIndex) return null;
      return <div key={panel.id} className={cx("ax-panel-group__item", panel.collapsed && "is-collapsed", panel.maximized && "is-maximized")} style={{ flex: panel.maximized ? "1 1 100%" : panel.collapsed ? "0 0 auto" : panel.size + " 1 0%" }} onDragOver={(event) => { if (panelDrag.current !== null && panelDrag.current !== index) event.preventDefault(); }} onDrop={(event) => { event.preventDefault(); const from = panelDrag.current; panelDrag.current = null; if (from !== null) movePanel(from, index); }}>
        {onReorder && panels.length > 1 && maximizedIndex < 0 ? <button type="button" className="ax-panel-group__reorder" draggable aria-label="拖动重排面板，或按 Alt 加方向键移动" onDragStart={(event) => { panelDrag.current = index; event.dataTransfer.effectAllowed = "move"; event.dataTransfer.setData("text/plain", panel.id); }} onDragEnd={() => { panelDrag.current = null; }} onKeyDown={(event) => { if (!event.altKey) return; const target = event.key === "Home" ? 0 : event.key === "End" ? panels.length - 1 : event.key === "ArrowLeft" || event.key === "ArrowUp" ? index - 1 : event.key === "ArrowRight" || event.key === "ArrowDown" ? index + 1 : index; if (target !== index) { event.preventDefault(); movePanel(index, target); } }}><Icon name="more-horizontal" size={14} /></button> : null}
        <div className="ax-panel-group__content">{renderPanel ? renderPanel(panel, index) : <section className="ax-workspace-panel"><PanelHeader title={panel.title ?? panel.id} actions={<><button type="button" className="ax-panel-icon-button" aria-label={panel.maximized ? "还原面板" : "最大化面板"} onClick={() => toggleMaximized(index)}><Icon name={panel.maximized ? "minimize" : "maximize"} size={14} /></button><button type="button" className="ax-panel-icon-button" aria-label={(panel.collapsed ? "展开" : "折叠") + "面板"} onClick={() => toggleCollapsed(index)}><Icon name={panel.collapsed ? "chevron-right" : "chevron-down"} size={14} /></button></>} /><div className="ax-workspace-panel__body">{panel.content}</div></section>}</div>
        {maximizedIndex < 0 && index < panels.length - 1 ? <button type="button" className="ax-panel-group__handle" role="separator" aria-label="调整相邻面板" aria-orientation={orientation} onPointerDown={(event) => { drag.current = { index, position: position(event) }; event.currentTarget.setPointerCapture?.(event.pointerId); }} onPointerMove={(event) => { if (!drag.current) return; const next = position(event); resize(index, next - drag.current.position); drag.current.position = next; }} onPointerUp={(event) => { drag.current = null; event.currentTarget.releasePointerCapture?.(event.pointerId); }} onPointerCancel={() => { drag.current = null; }} onKeyDown={(event) => { if (event.key === "Home" || event.key === "End" || event.key === "ArrowLeft" || event.key === "ArrowUp") { event.preventDefault(); resize(index, event.key === "Home" ? -10000 : event.key === "End" ? 10000 : -16); } else if (event.key === "ArrowRight" || event.key === "ArrowDown") { event.preventDefault(); resize(index, 16); } }} /> : null}
      </div>;
    })}
  </div>;
}

export interface WorkspaceProps extends Omit<PanelGroupProps, "title"> { title?: ReactNode; actions?: ReactNode; }
/** Frame around a panel group with a stable landmark and header. */
export function Workspace({ title = "工作区", actions, className, ...props }: WorkspaceProps) {
  return <div className={cx("ax-workspace", className)}><header className="ax-workspace__header"><PanelHeader title={title} actions={actions} /><PanelToolbar><span className="ax-workspace__hint">拖动或使用方向键调整面板</span></PanelToolbar></header><PanelGroup {...props} /></div>;
}

export interface DockLayoutProps { initial: WorkspaceState; onChange?: (state: WorkspaceState) => void; onReorder?: (from: number, to: number) => void; renderPanel?: (panel: WorkspacePanel, index: number) => ReactNode; className?: string; label?: string; }
/** Versioned dock layout model; serialization is explicit and persistence belongs to the host. */
export function DockLayout({ initial, onChange, onReorder, renderPanel, className, label = "停靠布局" }: DockLayoutProps) {
  const [state, setState] = useState(() => normalizeWorkspaceState(initial));
  const updatePanels = (panels: WorkspacePanel[]) => { const next = { ...state, panels }; setState(next); onChange?.(next); };
  return <div className={cx("ax-dock-layout", className)} data-layout-version={state.version} aria-label={label}><PanelGroup orientation={state.orientation} panels={state.panels as PanelGroupPanel[]} onChange={(panels) => updatePanels(panels)} onReorder={(from, to) => { updatePanels(reorderPanels(state.panels, from, to)); onReorder?.(from, to); }} {...(renderPanel ? { renderPanel } : {})} /></div>;
}
export function serializeDockLayout(state: WorkspaceState): string { return serializeWorkspace(state); }
export function restoreDockLayout(json: string): WorkspaceState { return restoreWorkspace(json); }

export interface DraggableTab extends WorkspaceTab { content?: ReactNode; icon?: ReactNode; }
export interface DraggableTabsProps extends Omit<HTMLAttributes<HTMLDivElement>, "onSelect"> { tabs: DraggableTab[]; activeId?: string; idPrefix?: string; onSelect?: (id: string) => void; onClose?: (id: string) => void; onReorder?: (from: number, to: number) => void; label?: string; }
/** Drag, close and roving-keyboard tab strip; tabs remain controlled by the caller. */
export function DraggableTabs({ tabs, activeId, idPrefix, onSelect, onClose, onReorder, label = "标签页", className, ...props }: DraggableTabsProps) {
  const generated = stableId(useId()); const prefix = idPrefix ?? "ax-workbench-tab-" + generated;
  const buttons = useRef<Array<HTMLButtonElement | null>>([]); const dragIndex = useRef<number | null>(null); const active = tabs.findIndex((tab) => tab.id === activeId && !tab.disabled); const focusIndex = active >= 0 ? active : tabs.findIndex((tab) => !tab.disabled);
  const move = (from: number, to: number) => { if (from === to || to < 0 || to >= tabs.length) return; onReorder?.(from, to); focusSoon(buttons.current[to]); };
  const enabledIndexes = tabs.flatMap((tab, index) => tab.disabled ? [] : [index]);
  return <div role="tablist" aria-label={label} className={cx("ax-draggable-tabs", className)} {...props}>
    {tabs.map((tab, index) => <div key={tab.id} role="presentation" className={cx("ax-draggable-tab", index === active && "is-active", tab.disabled && "is-disabled")} draggable={!tab.disabled} onDragStart={(event) => { dragIndex.current = index; event.dataTransfer.effectAllowed = "move"; event.dataTransfer.setData("text/plain", tab.id); }} onDragOver={(event) => { if (dragIndex.current !== null) event.preventDefault(); }} onDrop={(event) => { event.preventDefault(); if (dragIndex.current !== null) move(dragIndex.current, index); dragIndex.current = null; }} onDragEnd={() => { dragIndex.current = null; }}>
      <button ref={(node) => { buttons.current[index] = node; }} id={prefix + "-" + tab.id} type="button" role="tab" aria-selected={index === active} tabIndex={index === focusIndex ? 0 : -1} disabled={tab.disabled} className="ax-draggable-tab__trigger" onClick={() => onSelect?.(tab.id)} onKeyDown={(event) => { if (event.key === "Delete" || event.key === "Backspace") { if (tab.closable !== false) { event.preventDefault(); onClose?.(tab.id); } return; } if (event.altKey && (event.key === "ArrowLeft" || event.key === "ArrowRight")) { event.preventDefault(); move(index, index + (event.key === "ArrowLeft" ? -1 : 1)); return; } const enabledAt = enabledIndexes.indexOf(index); if (enabledAt < 0) return; const next = enabledIndexes[moveFocusIndex(enabledAt, enabledIndexes.length, event.key)] ?? index; if (next !== index) { event.preventDefault(); buttons.current[next]?.focus(); onSelect?.(tabs[next]!.id); } }}>{tab.icon}{tab.title}</button>
      {tab.closable !== false && onClose ? <button type="button" className="ax-draggable-tab__close" aria-label={"关闭 " + tab.title} disabled={tab.disabled} onClick={() => onClose(tab.id)}><Icon name="x" size={12} /></button> : null}
    </div>)}
  </div>;
}

export interface TabGroupProps { tabs: DraggableTab[]; activeId?: string; onSelect?: (id: string) => void; onClose?: (id: string) => void; onReorder?: (from: number, to: number) => void; label?: string; className?: string; }
/** Controlled tabs with reorderable header and mounted active panel only. */
export function TabGroup({ tabs, activeId, onSelect, onClose, onReorder, label = "标签页", className }: TabGroupProps) {
  const prefix = "ax-workbench-tab-" + stableId(useId());
  const active = tabs.find((tab) => tab.id === activeId && !tab.disabled) ?? tabs.find((tab) => !tab.disabled);
  const panelId = prefix + "-panel-" + (active?.id ?? "empty");
  return <div className={cx("ax-tab-group", className)}><DraggableTabs tabs={tabs} idPrefix={prefix} {...(active ? { activeId: active.id } : {})} {...(onSelect ? { onSelect } : {})} {...(onClose ? { onClose } : {})} {...(onReorder ? { onReorder } : {})} label={label} />{active ? <div id={panelId} role="tabpanel" aria-labelledby={prefix + "-" + active.id} className="ax-tab-group__panel">{active.content}</div> : <div role="tabpanel" className="ax-tab-group__empty">没有打开的标签页</div>}</div>;
}

export interface PanelHeaderProps { title: ReactNode; subtitle?: ReactNode; actions?: ReactNode; className?: string; }
/** Compact header shared by workspace panels and review surfaces. */
export function PanelHeader({ title, subtitle, actions, className }: PanelHeaderProps) {
  return <header className={cx("ax-panel-header", className)}><div className="ax-panel-header__copy"><div className="ax-panel-header__title">{title}</div>{subtitle ? <div className="ax-panel-header__subtitle">{subtitle}</div> : null}</div>{actions ? <div className="ax-panel-header__actions">{actions}</div> : null}</header>;
}

export interface PanelToolbarProps extends HTMLAttributes<HTMLDivElement> { label?: string; }
export function PanelToolbar({ label = "面板工具", className, ...props }: PanelToolbarProps) {
  return <div role="toolbar" aria-label={label} className={cx("ax-panel-toolbar", className)} {...props} />;
}

