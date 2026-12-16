/**
 * @file advanced.tsx
 * @author zhaoxiaowei
 * @date 2026/12/16
 * @responsibility 提供受控浮层、悬停说明、光标上下文菜单和模态命令面板的 React 行为契约。
 */
import { cloneElement, isValidElement, useEffect, useId, useMemo, useRef, useState, type KeyboardEvent as ReactKeyboardEvent, type MouseEvent as ReactMouseEvent, type ReactElement, type ReactNode } from "react";
import { Icon, Kbd } from "./basics.js";
import { Dialog } from "./feedback.js";
import type { AxiomIconName } from "@ujnzxw/axiom-icons";

type Placement = "top" | "bottom" | "left" | "right";
type Change = (open: boolean) => void;

function useDismiss(open: boolean, anchor: { current: HTMLElement | null }, dismiss: (restore: boolean) => void) {
  useEffect(() => {
    if (!open) return;
    const onPointer = (event: Event) => { const target = event.target; if (target && !anchor.current?.contains(target as Node)) dismiss(false); };
    const onKey = (event: KeyboardEvent) => { if (event.key === "Escape") { event.preventDefault(); dismiss(true); } };
    document.addEventListener("mousedown", onPointer); document.addEventListener("keydown", onKey);
    return () => { document.removeEventListener("mousedown", onPointer); document.removeEventListener("keydown", onKey); };
  }, [open, anchor, dismiss]);
}

function focusTrigger(anchor: { current: HTMLElement | null }) {
  anchor.current?.querySelector<HTMLElement>("button:not([disabled]), a[href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex='-1'])")?.focus();
}

export interface PopoverProps { trigger: ReactNode; children: ReactNode; open?: boolean; defaultOpen?: boolean; onOpenChange?: Change; triggerMode?: "click" | "hover"; placement?: Placement; label?: string; className?: string; }

/** 触发器包装不改变宿主元素语义；支持点击或悬停两种打开方式，外部点击关闭，Escape 归还焦点。 */
export function Popover({ trigger, children, open, defaultOpen = false, onOpenChange, triggerMode = "click", placement = "bottom", label = "浮层内容", className }: PopoverProps) {
  const generated = useId(); const panelId = generated + "-popover"; const anchor = useRef<HTMLSpanElement>(null);
  const [inner, setInner] = useState(defaultOpen); const visible = open ?? inner;
  const update = (next: boolean, restore = false) => { if (next === visible) return; if (open === undefined) setInner(next); onOpenChange?.(next); if (!next && restore) focusTrigger(anchor); };
  const dismissRef = useRef<(restore: boolean) => void>(() => undefined); dismissRef.current = (restore: boolean) => update(false, restore);
  const stableDismiss = useRef((restore: boolean) => dismissRef.current(restore)).current;
  useDismiss(visible, anchor, stableDismiss);
  const triggerNode = isValidElement(trigger) ? cloneElement(trigger as ReactElement<Record<string, unknown>>, { "aria-haspopup": "dialog", "aria-expanded": visible, "aria-controls": visible ? panelId : undefined }) : trigger;
  return (
    <span ref={anchor} className="ax-popover-anchor" onMouseEnter={triggerMode === "hover" ? () => update(true) : undefined} onMouseLeave={triggerMode === "hover" ? () => update(false) : undefined} onFocus={triggerMode === "hover" ? () => update(true) : undefined}>
      <span className="ax-popover__trigger" onClick={() => { if (triggerMode === "click") update(!visible); }}>{triggerNode}</span>
      {visible ? <div id={panelId} role="dialog" aria-label={label} className={["ax-popover", "ax-popover__panel", className].filter(Boolean).join(" ")} data-placement={placement}>{children}</div> : null}
    </span>
  );
}

export interface HoverCardProps { trigger: ReactNode; children: ReactNode; open?: boolean; defaultOpen?: boolean; onOpenChange?: Change; showDelay?: number; closeDelay?: number; className?: string; label?: string; }

/** 悬浮卡片只由指针或焦点触发，延迟可避免快速扫过时闪烁。 */
export function HoverCard({ trigger, children, open, defaultOpen = false, onOpenChange, showDelay = 220, closeDelay = 120, className, label = "悬浮详情" }: HoverCardProps) {
  const generated = useId(); const panelId = generated + "-hover-card"; const anchor = useRef<HTMLSpanElement>(null);
  const [inner, setInner] = useState(defaultOpen); const visible = open ?? inner; const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const update = (next: boolean, restore = false) => { if (next === visible) return; if (open === undefined) setInner(next); onOpenChange?.(next); if (!next && restore) focusTrigger(anchor); };
  const updateRef = useRef(update); updateRef.current = update;
  const clear = () => { if (timer.current !== null) { clearTimeout(timer.current); timer.current = null; } };
  const later = (next: boolean, delay: number) => { clear(); timer.current = setTimeout(() => { timer.current = null; updateRef.current(next); }, Math.max(0, delay)); };
  useEffect(() => { if (!visible) return; const onKey = (event: KeyboardEvent) => { if (event.key === "Escape") { event.preventDefault(); clear(); updateRef.current(false, true); } }; document.addEventListener("keydown", onKey); return () => document.removeEventListener("keydown", onKey); }, [visible]);
  useEffect(() => clear, []);
  const triggerNode = isValidElement(trigger) ? cloneElement(trigger as ReactElement<Record<string, unknown>>, { "aria-describedby": visible ? panelId : undefined }) : trigger;
  return (
    <span ref={anchor} className="ax-hover-card__anchor" onMouseEnter={() => later(true, showDelay)} onMouseLeave={() => later(false, closeDelay)} onFocus={() => { clear(); update(true); }} onBlur={(event) => { if (!event.currentTarget.contains(event.relatedTarget as Node | null)) { clear(); update(false); } }}>
      {triggerNode}
      {visible ? <div id={panelId} role="tooltip" aria-label={label} className={["ax-popover", "ax-hover-card", className].filter(Boolean).join(" ")}>{children}</div> : null}
    </span>
  );
}

export interface ContextMenuItem { id: string; label: ReactNode; icon?: AxiomIconName; disabled?: boolean; danger?: boolean; onSelect?: () => void; }
export interface ContextMenuProps { items: readonly ContextMenuItem[]; children: ReactNode; label?: string; disabled?: boolean; className?: string; onOpenChange?: Change; }

/** 右键与键盘菜单键均在事件位置打开，不接管普通点击。 */
export function ContextMenu({ items, children, label = "上下文菜单", disabled = false, className, onOpenChange }: ContextMenuProps) {
  const area = useRef<HTMLDivElement>(null); const menu = useRef<HTMLDivElement>(null); const previous = useRef<HTMLElement | null>(null);
  const [position, setPosition] = useState<{ x: number; y: number } | null>(null);
  const close = (restore = false) => { setPosition(null); onOpenChange?.(false); if (restore) previous.current?.focus(); };
  const openAt = (x: number, y: number) => { const active = document.activeElement; previous.current = active && typeof (active as HTMLElement).focus === "function" ? active as HTMLElement : null; const width = typeof window === "undefined" ? 0 : window.innerWidth; const height = typeof window === "undefined" ? 0 : window.innerHeight; setPosition({ x: Math.max(8, Math.min(x, Math.max(8, width - 224))), y: Math.max(8, Math.min(y, Math.max(8, height - 240))) }); onOpenChange?.(true); };
  useEffect(() => {
    if (!position) return;
    menu.current?.querySelector<HTMLButtonElement>('[role="menuitem"]:not([disabled])')?.focus();
    const outside = (event: Event) => { const target = event.target; if (target && !menu.current?.contains(target as Node)) close(false); };
    const escape = (event: KeyboardEvent) => { if (event.key === "Escape") { event.preventDefault(); event.stopPropagation(); close(true); } };
    document.addEventListener("mousedown", outside); document.addEventListener("keydown", escape);
    return () => { document.removeEventListener("mousedown", outside); document.removeEventListener("keydown", escape); };
  }, [position]);
  const move = (root: HTMLElement, current: HTMLButtonElement, key: string) => { const enabled = [...root.querySelectorAll<HTMLButtonElement>('[role="menuitem"]:not([disabled])')]; if (!enabled.length) return; const index = enabled.indexOf(current); const next = key === "Home" ? 0 : key === "End" ? enabled.length - 1 : key === "ArrowDown" ? (index + 1) % enabled.length : (index - 1 + enabled.length) % enabled.length; enabled[next]?.focus(); };
  const onMenuKey = (event: ReactKeyboardEvent<HTMLDivElement>) => { if (!["ArrowDown", "ArrowUp", "Home", "End"].includes(event.key)) return; const target = event.target as HTMLElement | null; const current = target?.getAttribute("role") === "menuitem" ? target as HTMLButtonElement : menu.current?.querySelector<HTMLButtonElement>('[role="menuitem"]:not([disabled])'); if (current) { event.preventDefault(); move(event.currentTarget, current, event.key); } };
  return (
    <div ref={area} className={["ax-context-menu__area", className].filter(Boolean).join(" ")} onContextMenu={(event: ReactMouseEvent<HTMLDivElement>) => { if (disabled) return; event.preventDefault(); openAt(event.clientX, event.clientY); }} onKeyDown={(event: ReactKeyboardEvent<HTMLDivElement>) => { if (disabled || !(event.key === "ContextMenu" || (event.shiftKey && event.key === "F10"))) return; event.preventDefault(); const rect = area.current?.getBoundingClientRect(); openAt((rect?.left ?? 0) + 16, (rect?.top ?? 0) + 16); }}>
      {children}
      {position ? <div ref={menu} role="menu" aria-label={label} className="ax-menu ax-context-menu" style={{ left: position.x, top: position.y }} onKeyDown={onMenuKey}>{items.map((item) => <button key={item.id} type="button" role="menuitem" tabIndex={-1} disabled={item.disabled} className={"ax-menu__item" + (item.danger ? " ax-menu__item--danger" : "")} onClick={() => { if (item.disabled) return; item.onSelect?.(); close(true); }}>{item.icon ? <Icon name={item.icon} size={16} /> : null}<span>{item.label}</span></button>)}</div> : null}
    </div>
  );
}

export interface CommandItem { id: string; label: string; description?: string; keywords?: readonly string[]; icon?: AxiomIconName; shortcut?: string; group?: string; disabled?: boolean; onSelect?: () => void; }
export interface CommandPaletteProps { open: boolean; onClose: () => void; commands: readonly CommandItem[]; title?: string; placeholder?: string; emptyText?: string; className?: string; }

/** 命令面板只执行调用方提供的动作；过滤不改变原始分组顺序。 */
export function CommandPalette({ open, onClose, commands, title = "命令面板", placeholder = "输入命令名称或关键词", emptyText = "没有匹配的命令", className }: CommandPaletteProps) {
  const generated = useId(); const input = useRef<HTMLInputElement>(null); const [query, setQuery] = useState(""); const [active, setActive] = useState(0);
  const filtered = useMemo(() => { const needle = query.trim().toLowerCase(); return commands.filter((item) => !needle || [item.label, item.description ?? "", item.group ?? "", ...(item.keywords ?? [])].join(" ").toLowerCase().includes(needle)); }, [commands, query]);
  const groups = useMemo(() => { const map = new Map<string, Array<{ item: CommandItem; index: number }>>(); filtered.forEach((item, index) => { const name = item.group ?? "命令"; const list = map.get(name) ?? []; list.push({ item, index }); map.set(name, list); }); return [...map.entries()]; }, [filtered]);
  const enabled = useMemo(() => filtered.flatMap((item, index) => item.disabled ? [] : [index]), [filtered]);
  useEffect(() => { if (open) { setQuery(""); setActive(0); input.current?.focus(); } }, [open]);
  useEffect(() => { if (!open) return; setActive((current) => filtered[current] && !filtered[current].disabled ? current : enabled[0] ?? -1); }, [filtered, enabled, open]);
  const choose = (item: CommandItem | undefined) => { if (!item || item.disabled) return; item.onSelect?.(); onClose(); };
  const move = (key: string) => { if (!enabled.length) return; const current = enabled.indexOf(active); const next = key === "Home" ? enabled[0] : key === "End" ? enabled.at(-1) : key === "ArrowDown" ? enabled[(current + 1) % enabled.length] : enabled[(current - 1 + enabled.length) % enabled.length]; if (next !== undefined) setActive(next); };
  const onKeyDown = (event: ReactKeyboardEvent<HTMLInputElement>) => { if (["ArrowDown", "ArrowUp", "Home", "End"].includes(event.key)) { event.preventDefault(); move(event.key); } else if (event.key === "Enter") { event.preventDefault(); choose(filtered[active]); } else if (event.key === "Escape") { event.preventDefault(); event.stopPropagation(); onClose(); } };
  return (
    <Dialog open={open} onClose={onClose} title={title} className={["ax-command-palette", className].filter(Boolean).join(" ")}>
      <div className="ax-command-palette__search"><Icon name="search" size={16} /><input ref={input} className="ax-command-palette__input" type="search" role="combobox" aria-expanded="true" aria-controls={generated + "-commands"} aria-autocomplete="list" aria-activedescendant={active >= 0 && filtered[active] ? generated + "-command-" + active : undefined} aria-label={placeholder} placeholder={placeholder} value={query} onChange={(event) => setQuery(event.target.value)} onKeyDown={onKeyDown} /></div>
      <div id={generated + "-commands"} role="listbox" aria-label={title} className="ax-command-palette__list">
        {filtered.length ? groups.map(([name, entries]) => <div key={name} role="group" aria-label={name} className="ax-command-palette__group"><div className="ax-command-palette__group-label" role="presentation">{name}</div>{entries.map(({ item, index }) => <button key={item.id} id={generated + "-command-" + index} type="button" role="option" tabIndex={-1} disabled={item.disabled} aria-selected={index === active} data-active={index === active || undefined} className="ax-command-palette__item" onMouseEnter={() => { if (!item.disabled) setActive(index); }} onClick={() => choose(item)}>{item.icon ? <Icon name={item.icon} size={16} /> : <span className="ax-command-palette__icon" aria-hidden="true" />}<span className="ax-command-palette__copy"><strong>{item.label}</strong>{item.description ? <small>{item.description}</small> : null}</span>{item.shortcut ? <Kbd>{item.shortcut}</Kbd> : null}</button>)}</div>) : <div role="status" className="ax-command-palette__empty">{emptyText}</div>}
      </div>
      <div className="ax-command-palette__hint"><span><Kbd>↑</Kbd><Kbd>↓</Kbd> 移动</span><span><Kbd>Enter</Kbd> 执行</span><span><Kbd>Esc</Kbd> 关闭</span></div>
    </Dialog>
  );
}

