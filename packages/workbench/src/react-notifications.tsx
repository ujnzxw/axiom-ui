/**
 * @file react-notifications.tsx
 * @author zhaoxiaowei
 * @date 2026/12/16
 * @responsibility Provide controlled React notification inbox, grouping, filters and bulk actions.
 */
import { useMemo, type HTMLAttributes, type ReactNode } from "react";
import { Button, Icon, Spinner } from "@ujnzxw/axiom-react";
import { groupNotifications, type NotificationRecord } from "./core.js";

const cx = (...parts: Array<string | false | undefined>) => parts.filter(Boolean).join(" ");

export type NotificationFilterValue = "all" | "unread" | "read" | string;
export interface NotificationFilterProps extends Omit<HTMLAttributes<HTMLDivElement>, "onChange"> { value: NotificationFilterValue; onChange: (value: NotificationFilterValue) => void; categories?: readonly string[]; counts?: Readonly<Record<string, number>>; label?: string; }
export function NotificationFilter({ value, onChange, categories = [], counts, label = "通知筛选", className, ...props }: NotificationFilterProps) {
  const options: Array<{ value: string; label: string }> = [{ value: "all", label: "全部" }, { value: "unread", label: "未读" }, { value: "read", label: "已读" }, ...[...new Set(categories.filter((category) => !["all", "unread", "read"].includes(category)))].map((category) => ({ value: category, label: category }))];
  return <div role="group" aria-label={label} className={cx("ax-notification-filter", className)} {...props}>{options.map((option) => <button key={option.value} type="button" aria-pressed={value === option.value} className={"ax-notification-filter__item" + (value === option.value ? " is-active" : "")} onClick={() => onChange(option.value)}>{option.label}{counts?.[option.value] !== undefined ? <span>{counts[option.value]}</span> : null}</button>)}</div>;
}

export function NotificationBadge({ count, max = 99, dot = false, label }: { count?: number; max?: number; dot?: boolean; label?: string }) {
  const visible = dot ? "" : count && count > 0 ? (count > max ? max + "+" : String(count)) : "";
  if (!visible && !dot) return null;
  return <span className="ax-notification-badge" aria-label={label ?? (count ? count + " 条未读通知" : "有未读通知")}>{visible}</span>;
}

export interface NotificationActionRecord { id: string; label: string; tone?: "default" | "danger"; disabled?: boolean; }
export function NotificationActions({ notificationId, actions, onAction, label = "通知操作" }: { notificationId: string; actions: readonly NotificationActionRecord[]; onAction?: (notificationId: string, actionId: string) => void; label?: string }) {
  if (!actions.length) return null;
  return <div role="group" aria-label={label} className="ax-notification-actions">{actions.map((action) => <Button key={action.id} size="xs" variant={action.tone === "danger" ? "danger" : "ghost"} disabled={action.disabled} onClick={() => onAction?.(notificationId, action.id)}>{action.label}</Button>)}</div>;
}

export interface NotificationItemProps { item: NotificationRecord; selected?: boolean; onSelect?: (id: string, selected: boolean) => void; onRead?: (id: string, read: boolean) => void; onAction?: (id: string, actionId: string) => void; onRemove?: (id: string) => void; actionsLabel?: string; }
export function NotificationItem({ item, selected, onSelect, onRead, onAction, onRemove, actionsLabel }: NotificationItemProps) {
  const time = item.time instanceof Date ? item.time.toLocaleString() : item.time;
  return <article className={cx("ax-notification-item", !item.read && "is-unread", item.priority && "ax-notification-item--" + item.priority)} data-read={item.read ? "true" : "false"}>
    {onSelect ? <input type="checkbox" aria-label={"选择通知 " + item.title} checked={Boolean(selected)} onChange={(event) => onSelect(item.id, event.target.checked)} /> : <span className="ax-notification-item__dot" aria-hidden="true" />}
    <div className="ax-notification-item__content"><div className="ax-notification-item__heading"><strong>{item.title}</strong>{item.category ? <span className="ax-notification-item__category">{item.category}</span> : null}{!item.read ? <span className="ax-sr-only">未读</span> : null}</div>{item.description ? <p>{item.description}</p> : null}<div className="ax-notification-item__meta"><time>{time}</time>{onRead ? <button type="button" className="ax-notification-item__link" onClick={() => onRead(item.id, !item.read)}>{item.read ? "标为未读" : "标为已读"}</button> : null}{onRemove ? <button type="button" className="ax-notification-item__link" onClick={() => onRemove(item.id)}>移除</button> : null}</div></div>
    {item.actions?.length ? <NotificationActions notificationId={item.id} actions={item.actions} {...(onAction ? { onAction } : {})} {...(actionsLabel === undefined ? {} : { label: actionsLabel })} /> : null}
  </article>;
}

export interface NotificationListProps { items: readonly NotificationRecord[]; loading?: boolean; error?: string; emptyText?: string; onRetry?: () => void; selectedIds?: readonly string[]; onSelect?: (id: string, selected: boolean) => void; onRead?: (id: string, read: boolean) => void; onRemove?: (id: string) => void; onAction?: (id: string, actionId: string) => void; }
export function NotificationList({ items, loading, error, emptyText = "没有通知", onRetry, selectedIds = [], onSelect, onRead, onRemove, onAction }: NotificationListProps) {
  if (loading) return <div role="status" className="ax-notification-state"><Spinner label="正在加载通知" /><span>正在加载通知…</span></div>;
  if (error) return <div role="alert" className="ax-notification-state"><Icon name="alert-triangle" size={18} /><span>{error}</span>{onRetry ? <Button size="sm" onClick={onRetry}>重试</Button> : null}</div>;
  if (!items.length) return <div role="status" className="ax-notification-state"><Icon name="bell" size={20} /><span>{emptyText}</span></div>;
  return <div className="ax-notification-list">{items.map((item) => <NotificationItem key={item.id} item={item} selected={selectedIds.includes(item.id)} {...(onSelect ? { onSelect } : {})} {...(onRead ? { onRead } : {})} {...(onRemove ? { onRemove } : {})} {...(onAction ? { onAction } : {})} />)}</div>;
}

export function NotificationGroup({ label, children, items, ...props }: { label: string; children?: ReactNode; items?: readonly NotificationRecord[]; onSelect?: (id: string, selected: boolean) => void; onRead?: (id: string, read: boolean) => void; onRemove?: (id: string) => void; onAction?: (id: string, actionId: string) => void }) {
  return <section className="ax-notification-group" aria-label={label}><h3>{label}</h3>{children ?? (items ? <NotificationList items={items} {...props} /> : null)}</section>;
}

export interface NotificationCenterProps { items: readonly NotificationRecord[]; filter?: NotificationFilterValue; onFilterChange?: (value: NotificationFilterValue) => void; selectedIds?: readonly string[]; onSelect?: (id: string, selected: boolean) => void; onRead?: (id: string, read: boolean) => void; onReadAll?: () => void; onRemove?: (id: string) => void; onAction?: (id: string, actionId: string) => void; loading?: boolean; error?: string; onRetry?: () => void; title?: ReactNode; emptyText?: string; }
/** Fully controlled inbox: grouping is visual, read/selection/action state stays with the consumer. */
export function NotificationCenter({ items, filter = "all", onFilterChange, selectedIds = [], onSelect, onRead, onReadAll, onRemove, onAction, loading, error, onRetry, title = "通知中心", emptyText = "没有通知" }: NotificationCenterProps) {
  const categories = useMemo(() => [...new Set(items.map((item) => item.category).filter((value): value is string => Boolean(value)))], [items]);
  const unread = items.filter((item) => !item.read).length;
  const visible = items.filter((item) => filter === "all" ? true : filter === "unread" ? !item.read : filter === "read" ? Boolean(item.read) : item.category === filter);
  const groups = groupNotifications(visible);
  const body = loading || error ? <NotificationList items={[]} {...(loading ? { loading: true } : {})} {...(error === undefined ? {} : { error })} {...(onRetry ? { onRetry } : {})} emptyText={emptyText} selectedIds={selectedIds} /> : groups.length ? groups.map((group) => <NotificationGroup key={group.key} label={group.label} items={group.items} {...(onSelect ? { onSelect } : {})} {...(onRead ? { onRead } : {})} {...(onRemove ? { onRemove } : {})} {...(onAction ? { onAction } : {})} />) : <NotificationList items={[]} emptyText={emptyText} selectedIds={selectedIds} />;
  return <section className="ax-notification-center" aria-label={typeof title === "string" ? title : "通知中心"}><header className="ax-notification-center__header"><div><h2>{title}</h2><NotificationBadge count={unread} /></div>{onReadAll ? <Button size="sm" variant="ghost" disabled={!unread} onClick={onReadAll}>全部标为已读</Button> : null}</header>{onFilterChange ? <NotificationFilter value={filter} onChange={onFilterChange} categories={categories} counts={{ all: items.length, unread }} /> : null}<div className="ax-notification-center__body">{body}</div></section>;
}

