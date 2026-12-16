/**
 * @file feedback.tsx
 * @author zhaoxiaowei
 * @date 2026/12/15
 * @responsibility Express alerts, dialogs, toasts and recoverable states with consistent semantics.
 */
import { cloneElement, isValidElement, useEffect, useId, useRef, useState, type HTMLAttributes, type ReactElement, type ReactNode } from "react";
import { Button, Icon, IconButton } from "./basics.js";
import { cx, type Tone } from "./utils.js";

export function Alert({ tone = "info", title, children, className, ...props }: Omit<HTMLAttributes<HTMLDivElement>, "title"> & { tone?: Tone; title?: ReactNode }) {
  const role = tone === "danger" || tone === "warning" ? "alert" : "status";
  return <div role={role} className={cx("ax-alert", `ax-alert--${tone}`, className)} {...props}><Icon name={tone === "danger" || tone === "warning" ? "alert-triangle" : tone === "success" ? "circle-check" : "info"} /> {title ? <div className="ax-stack ax-stack--xs"><strong>{title}</strong>{children ? <div>{children}</div> : null}</div> : <div>{children}</div>}</div>;
}
export function Banner({ tone = "neutral", className, ...props }: HTMLAttributes<HTMLDivElement> & { tone?: Tone }) { return <div role="status" className={cx("ax-banner", `ax-banner--${tone}`, className)} {...props} />; }
export function EmptyState({ title, description, action, icon = "layers", className }: { title: ReactNode; description?: ReactNode; action?: ReactNode; icon?: React.ComponentProps<typeof Icon>["name"]; className?: string }) {
  return <div className={cx("ax-empty", className)}><Icon name={icon} size={24} /><div className="ax-empty__title">{title}</div>{description ? <p>{description}</p> : null}{action}</div>;
}
export function Result({ status = "info", title, description, action, className }: { status?: "info" | "success" | "warning" | "danger"; title: ReactNode; description?: ReactNode; action?: ReactNode; className?: string }) {
  return <div className={cx("ax-result", className)} role="status"><Icon name={status === "success" ? "circle-check" : status === "danger" || status === "warning" ? "alert-triangle" : "info"} size={28} /><div className="ax-result__title">{title}</div>{description ? <p className="ax-text-muted">{description}</p> : null}{action}</div>;
}

export interface DialogProps { open: boolean; onClose?: () => void; title: ReactNode; children: ReactNode; footer?: ReactNode; className?: string; unstyled?: boolean; headerClassName?: string; bodyClassName?: string; footerClassName?: string; }
export function Dialog({ open, onClose, title, children, footer, className, unstyled = false, headerClassName, bodyClassName, footerClassName }: DialogProps) {
  const ref = useRef<HTMLDialogElement>(null); const previous = useRef<HTMLElement | null>(null); const titleId = useId();
  useEffect(() => {
    if (!open) return;
    const node = ref.current; if (!node) return;
    previous.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    if (!node.open) { if (typeof node.showModal === "function") node.showModal(); else node.setAttribute("open", ""); }
    return () => { if (node.open) node.close(); previous.current?.focus(); };
  }, [open]);
  if (!open) return null;
  return <dialog ref={ref} aria-labelledby={titleId} className={unstyled ? className : cx("ax-dialog", className)} onCancel={(e) => { e.preventDefault(); onClose?.(); }} style={unstyled ? undefined : { padding: 0 }}><div className={unstyled ? headerClassName : "ax-dialog__header"}><h2 id={titleId} className={unstyled ? undefined : "ax-typography--section-title"}>{title}</h2><IconButton unstyled={unstyled} icon="x" label="关闭" variant="ghost" size="sm" onClick={onClose} /></div><div className={unstyled ? bodyClassName : "ax-dialog__body"}>{children}</div>{footer ? <div className={unstyled ? footerClassName : "ax-dialog__footer"}>{footer}</div> : null}</dialog>;
}
export interface DrawerProps extends Omit<DialogProps, "className"> { side?: "right" | "left"; className?: string; }
export function Drawer({ open, onClose, title, children, footer, side = "right", className }: DrawerProps) {
  const ref = useRef<HTMLElement>(null); const previous = useRef<HTMLElement | null>(null); const closeRef = useRef(onClose); closeRef.current = onClose;
  useEffect(() => {
    if (!open) return;
    const node = ref.current; previous.current = document.activeElement instanceof HTMLElement ? document.activeElement : null; node?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") { event.preventDefault(); closeRef.current?.(); return; }
      if (event.key !== "Tab" || !node) return;
      const items = [...node.querySelectorAll<HTMLElement>('button:not([disabled]), a[href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])')];
      if (items.length === 0) { event.preventDefault(); node.focus(); return; }
      const first = items[0]!; const last = items.at(-1)!;
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); } else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
    };
    document.addEventListener("keydown", onKey);
    return () => { document.removeEventListener("keydown", onKey); previous.current?.focus(); };
  }, [open]);
  if (!open) return null;
  return <><div className="ax-overlay" aria-hidden="true" onClick={onClose} /><aside ref={ref} tabIndex={-1} role="dialog" aria-modal="true" aria-label={typeof title === "string" ? title : undefined} className={cx("ax-drawer", side === "left" && "ax-drawer--left", className)}><div className="ax-drawer__header"><h2 className="ax-typography--section-title">{title}</h2><IconButton icon="x" label="关闭" variant="ghost" size="sm" onClick={onClose} /></div><div className="ax-drawer__body">{children}</div>{footer ? <div className="ax-drawer__footer">{footer}</div> : null}</aside></>;
}
/** 悬浮或键盘聚焦时显示说明，并把描述关联到可聚焦的触发元素。 */
export function Tooltip({ label, children, className, unstyled = false, panelClassName }: { label: string; children: ReactNode; className?: string; unstyled?: boolean; panelClassName?: string }) {
  const id = useId(); const [open, setOpen] = useState(false);
  useEffect(() => { if (!open) return; const close = (event: KeyboardEvent) => { if (event.key === "Escape") setOpen(false); }; document.addEventListener("keydown", close); return () => document.removeEventListener("keydown", close); }, [open]);
  const trigger = isValidElement(children) ? cloneElement(children as ReactElement<{ "aria-describedby"?: string }>, { "aria-describedby": [(children as ReactElement<{ "aria-describedby"?: string }>).props["aria-describedby"], id].filter(Boolean).join(" ") }) : children;
  return <span className={unstyled ? className : cx("ax-tooltip-anchor", className)} onMouseEnter={() => setOpen(true)} onMouseLeave={() => setOpen(false)} onFocus={() => setOpen(true)} onBlur={() => setOpen(false)}>{trigger}<span id={id} role="tooltip" className={unstyled ? panelClassName : cx("ax-tooltip", panelClassName)} data-open={open || undefined}>{label}</span></span>;
}
export function Menu({ items, label = "操作菜单", className, onClose, unstyled = false }: { items: Array<{ id: string; label: ReactNode; icon?: React.ComponentProps<typeof Icon>["name"]; danger?: boolean; disabled?: boolean; className?: string; onSelect: () => void }>; label?: string; className?: string; onClose?: () => void; unstyled?: boolean }) {
  const move = (root: HTMLDivElement, current: HTMLElement, direction: 1 | -1 | "first" | "last") => { const enabled = [...root.querySelectorAll<HTMLButtonElement>('[role="menuitem"]:not([disabled])')]; if (!enabled.length) return; const index = enabled.indexOf(current as HTMLButtonElement); const next = direction === "first" ? 0 : direction === "last" ? enabled.length - 1 : (index + direction + enabled.length) % enabled.length; enabled[next]?.focus(); };
  return <div role="menu" aria-label={label} className={unstyled ? className : cx("ax-menu", className)} onKeyDown={(event) => { const current = event.target instanceof HTMLElement ? event.target.closest<HTMLElement>('[role="menuitem"]') : null; if (!current) return; if (event.key === "ArrowDown") { event.preventDefault(); move(event.currentTarget, current, 1); } else if (event.key === "ArrowUp") { event.preventDefault(); move(event.currentTarget, current, -1); } else if (event.key === "Home") { event.preventDefault(); move(event.currentTarget, current, "first"); } else if (event.key === "End") { event.preventDefault(); move(event.currentTarget, current, "last"); } else if (event.key === "Escape") { event.preventDefault(); onClose?.(); } }}>{items.map((item) => <button key={item.id} type="button" role="menuitem" disabled={item.disabled} className={unstyled ? item.className : cx("ax-menu__item", item.danger && "ax-menu__item--danger", item.className)} onClick={item.onSelect}>{item.icon ? <Icon name={item.icon} size={16} /> : null}{item.label}</button>)}</div>;
}
export interface ToastMessage { id: string; title: ReactNode; description?: ReactNode; tone?: Tone; action?: { label: string; onClick: () => void }; }
export function Toast({ title, description, tone = "info", action, onDismiss }: Omit<ToastMessage, "id"> & { onDismiss?: () => void }) {
  return <div className="ax-toast"><Icon name={tone === "danger" ? "alert-triangle" : tone === "success" ? "circle-check" : "info"} /><div className="ax-grow"><strong>{title}</strong>{description ? <div className="ax-text-muted">{description}</div> : null}</div>{action ? <Button size="xs" variant="ghost" onClick={action.onClick}>{action.label}</Button> : null}{onDismiss ? <IconButton icon="x" label="关闭通知" size="xs" variant="ghost" onClick={onDismiss} /> : null}</div>;
}
export function ToastRegion({ messages, onDismiss, label = "通知" }: { messages: ToastMessage[]; onDismiss?: (id: string) => void; label?: string }) {
  return <div className="ax-toast-region" role="region" aria-label={label} aria-live="polite">{messages.map((message) => <div key={message.id} className="ax-toast"><Icon name={message.tone === "danger" ? "alert-triangle" : message.tone === "success" ? "circle-check" : "info"} /><div className="ax-grow"><strong>{message.title}</strong>{message.description ? <div className="ax-text-muted">{message.description}</div> : null}</div>{message.action ? <Button size="xs" variant="ghost" onClick={message.action.onClick}>{message.action.label}</Button> : null}{onDismiss ? <IconButton icon="x" label="关闭通知" size="xs" variant="ghost" onClick={() => onDismiss(message.id)} /> : null}</div>)}</div>;
}
