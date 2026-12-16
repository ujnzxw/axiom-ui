/**
 * @file react-review.tsx
 * @author zhaoxiaowei
 * @date 2026/12/16
 * @responsibility Provide React execution trace, structured inspection, diff and artifact review components.
 */
import { useMemo, useState, type ReactNode } from "react";
import { Badge, Button, EmptyState, Icon } from "@ujnzxw/axiom-react";
import { buildSplitDiffRows, diffLines, filterTraceEvents, formatStructuredValue, type ReviewArtifact, type TraceEventRecord, type TraceFilterState } from "./core.js";

const cx = (...parts: Array<string | false | undefined>) => parts.filter(Boolean).join(" ");
const statusLabel: Record<TraceEventRecord["status"], string> = { pending: "等待", running: "执行中", success: "成功", error: "失败", waiting: "等待确认", skipped: "已跳过", cancelled: "已取消" };
const statusTone = (status: TraceEventRecord["status"]) => status === "success" ? "success" : status === "error" ? "danger" : status === "running" || status === "waiting" ? "info" : status === "cancelled" || status === "skipped" ? "neutral" : "warning";

export function TraceFilter({ value, onChange, statuses = ["all", "pending", "running", "success", "error", "waiting", "skipped", "cancelled"], kinds = [], label = "轨迹筛选" }: { value: TraceFilterState; onChange: (value: TraceFilterState) => void; statuses?: readonly string[]; kinds?: readonly string[]; label?: string }) {
  return <div className="ax-trace-filter" role="search" aria-label={label}><input type="search" aria-label="搜索轨迹事件" placeholder="搜索事件名称、摘要或标识" value={value.query ?? ""} onChange={(event) => onChange({ ...value, query: event.target.value })} /><select aria-label="按状态筛选" value={value.status ?? "all"} onChange={(event) => onChange({ ...value, status: event.target.value === "all" ? undefined : event.target.value })}>{statuses.map((status) => <option key={status} value={status}>{status === "all" ? "全部状态" : statusLabel[status as keyof typeof statusLabel] ?? status}</option>)}</select>{kinds.length ? <select aria-label="按类型筛选" value={value.kind ?? "all"} onChange={(event) => onChange({ ...value, kind: event.target.value === "all" ? undefined : event.target.value })}><option value="all">全部类型</option>{kinds.map((kind) => <option key={kind} value={kind}>{kind}</option>)}</select> : null}</div>;
}

export interface TraceEventProps { event: TraceEventRecord; expanded?: boolean; onToggle?: (id: string) => void; }
export function TraceEvent({ event, expanded, onToggle }: TraceEventProps) {
  const detailId = "ax-trace-event-" + event.id;
  return <li className={"ax-trace-event ax-trace-event--" + event.status} data-status={event.status}><span className="ax-trace-event__marker" aria-hidden="true"><Icon name={event.status === "success" ? "circle-check" : event.status === "error" ? "alert-triangle" : event.status === "running" ? "loader" : "clock"} size={16} /></span><div className="ax-trace-event__body"><button type="button" className="ax-trace-event__summary" aria-expanded={expanded} aria-controls={detailId} onClick={() => onToggle?.(event.id)}><span><strong>{event.name}</strong>{event.summary ? <small>{event.summary}</small> : null}</span><span className="ax-trace-event__meta"><Badge tone={statusTone(event.status)}>{statusLabel[event.status]}</Badge>{event.timestamp ? <time>{event.timestamp}</time> : null}<Icon name={expanded ? "chevron-down" : "chevron-right"} size={14} /></span></button>{expanded ? <div id={detailId} className="ax-trace-event__detail">{event.detail === undefined ? <p className="ax-text-muted">此事件没有附加详情。</p> : <StructuredDataViewer data={event.detail} label={event.name + " 详情"} />}</div> : null}</div></li>;
}

/** Safe structured data inspector. Values are stringified as escaped text, never injected as HTML. */
export function StructuredDataViewer({ data, label = "结构化数据", collapsed = false }: { data: unknown; label?: string; collapsed?: boolean }) {
  const text = useMemo(() => formatStructuredValue(data), [data]);
  if (collapsed) return <details className="ax-structured-data"><summary>{label}</summary><pre><code>{text}</code></pre></details>;
  return <div className="ax-structured-data" aria-label={label}><pre tabIndex={0}><code>{text}</code></pre></div>;
}

export function EventDetail({ event, allowRaw = false, showRaw, onShowRawChange }: { event: TraceEventRecord; allowRaw?: boolean; showRaw?: boolean; onShowRawChange?: (show: boolean) => void }) {
  const [localRaw, setLocalRaw] = useState(false); const raw = showRaw ?? localRaw;
  return <section className="ax-event-detail" aria-label={event.name + " 事件详情"}><header><div><h3>{event.name}</h3><p>{event.summary ?? "无摘要"}</p></div><Badge tone={statusTone(event.status)}>{statusLabel[event.status]}</Badge></header><dl><div><dt>事件标识</dt><dd><code>{event.id}</code></dd></div><div><dt>时间</dt><dd>{event.timestamp ?? "未提供"}</dd></div><div><dt>类型</dt><dd>{event.kind ?? "未分类"}</dd></div></dl>{event.detail !== undefined ? <StructuredDataViewer data={event.detail} label="用户视图详情" /> : null}{allowRaw && event.raw !== undefined ? <div className="ax-event-detail__raw"><Button size="xs" variant="ghost" onClick={() => { const next = !raw; if (showRaw === undefined) setLocalRaw(next); onShowRawChange?.(next); }}>{raw ? "隐藏技术事件" : "查看技术事件"}</Button>{raw ? <StructuredDataViewer data={event.raw} label="技术事件原始数据" /> : null}</div> : null}</section>;
}

export function ExecutionTrace({ events, title = "执行轨迹", emptyText = "暂无执行事件", className }: { events: readonly TraceEventRecord[]; title?: ReactNode; emptyText?: string; className?: string }) {
  const [expanded, setExpanded] = useState<string | null>(null);
  return <section className={cx("ax-execution-trace", className)} aria-label={typeof title === "string" ? title : "执行轨迹"}><header><h3>{title}</h3><span>{events.length} 个事件</span></header>{events.length ? <ol className="ax-execution-trace__list">{events.map((event) => <TraceEvent key={event.id} event={event} expanded={expanded === event.id} onToggle={(id) => setExpanded((current) => current === id ? null : id)} />)}</ol> : <EmptyState title={emptyText} icon="activity" />}</section>;
}

export interface TraceInspectorProps { events: readonly TraceEventRecord[]; filter?: TraceFilterState; onFilterChange?: (value: TraceFilterState) => void; selectedId?: string; onSelect?: (id: string) => void; allowRaw?: boolean; showRaw?: boolean; onShowRawChange?: (value: boolean) => void; title?: string; }
/** Split trace list and event detail. Raw visibility is gated by caller-owned authorization. */
export function TraceInspector({ events, filter, onFilterChange, selectedId, onSelect, allowRaw = false, showRaw, onShowRawChange, title = "轨迹检查器" }: TraceInspectorProps) {
  const [localFilter, setLocalFilter] = useState<TraceFilterState>({}); const [localSelected, setLocalSelected] = useState<string | undefined>(events[0]?.id);
  const currentFilter = filter ?? localFilter; const selected = selectedId ?? localSelected; const setFilter = (value: TraceFilterState) => { if (!filter) setLocalFilter(value); onFilterChange?.(value); };
  const visible = filterTraceEvents(events, currentFilter); const current = visible.find((event) => event.id === selected) ?? visible[0]; const kinds = [...new Set(events.map((event) => event.kind).filter((kind): kind is string => Boolean(kind)))];
  return <section className="ax-trace-inspector" aria-label={title}><header><h3>{title}</h3><TraceFilter value={currentFilter} onChange={setFilter} kinds={kinds} /></header><div className="ax-trace-inspector__body"><div className="ax-trace-inspector__list">{visible.length ? <ol>{visible.map((event) => <TraceEvent key={event.id} event={event} expanded={event.id === current?.id} onToggle={(id) => { if (!selectedId) setLocalSelected(id); onSelect?.(id); }} />)}</ol> : <EmptyState title="没有符合条件的轨迹事件" icon="activity" />}</div><div className="ax-trace-inspector__detail">{current ? <EventDetail event={current} allowRaw={allowRaw} {...(showRaw === undefined ? {} : { showRaw })} {...(onShowRawChange ? { onShowRawChange } : {})} /> : <EmptyState title="选择一个事件" icon="activity" />}</div></div></section>;
}

export function DiffViewer({ before, after, oldLabel = "修改前", newLabel = "修改后", mode = "unified", label = "文本差异" }: { before: string; after: string; oldLabel?: string; newLabel?: string; mode?: "unified" | "split"; label?: string }) {
  const lines = useMemo(() => diffLines(before, after), [before, after]); const additions = lines.filter((line) => line.kind === "add").length; const removals = lines.filter((line) => line.kind === "remove").length;
  const splitRows = useMemo(() => buildSplitDiffRows(lines), [lines]);
  const body = !lines.length ? <div className="ax-workbench-empty">两侧内容相同</div> : mode === "split" ? splitRows.map((row, index) => <div key={index} role="row" className="ax-diff-viewer__split-row"><code role="cell" aria-label={oldLabel + "：" + (row.old?.text ?? "空")} className={"ax-diff-viewer__split-cell ax-diff-viewer__line--" + (row.old?.kind ?? "empty")}><span className="ax-diff-viewer__number" aria-hidden="true">{row.old?.oldLine ?? ""}</span><span className="ax-diff-viewer__sign" aria-hidden="true">{row.old?.kind === "remove" ? "−" : " "}</span><span className="ax-diff-viewer__split-text">{row.old?.text || " "}</span></code><code role="cell" aria-label={newLabel + "：" + (row.new?.text ?? "空")} className={"ax-diff-viewer__split-cell ax-diff-viewer__line--" + (row.new?.kind ?? "empty")}><span className="ax-diff-viewer__number" aria-hidden="true">{row.new?.newLine ?? ""}</span><span className="ax-diff-viewer__sign" aria-hidden="true">{row.new?.kind === "add" ? "+" : " "}</span><span className="ax-diff-viewer__split-text">{row.new?.text || " "}</span></code></div>) : lines.map((line, index) => <div key={index} role="row" className={"ax-diff-viewer__line ax-diff-viewer__line--" + line.kind}><span className="ax-diff-viewer__number" aria-hidden="true">{line.oldLine ?? ""}</span><span className="ax-diff-viewer__number" aria-hidden="true">{line.newLine ?? ""}</span><span className="ax-diff-viewer__sign" aria-hidden="true">{line.kind === "add" ? "+" : line.kind === "remove" ? "−" : " "}</span><code role="cell">{line.text || " "}</code><span className="ax-sr-only">{line.kind === "add" ? "新增" : line.kind === "remove" ? "删除" : "未变"}</span></div>);
  return <section className="ax-diff-viewer" aria-label={label} data-mode={mode}><header><span>{oldLabel}</span><span>{newLabel}</span><span className="ax-diff-viewer__stats"><em>+{additions}</em><del>−{removals}</del></span></header><div className="ax-diff-viewer__body" role="table" aria-label={label}>{body}</div></section>;
}

export interface ReviewVersion { id: string; label: string; content?: ReactNode; status?: string; }
export interface ArtifactReviewProps { artifact: ReviewArtifact; versions?: readonly ReviewVersion[]; preview?: ReactNode; changes?: ReactNode; busy?: boolean; onApprove?: (id: string) => void; onReject?: (id: string) => void; onRequestChanges?: (id: string) => void; approveLabel?: string; rejectLabel?: string; }
/** Review workspace for caller-provided artifacts, versions and explicit decisions. */
export function ArtifactReview({ artifact, versions = [], preview, changes, busy = false, onApprove, onReject, onRequestChanges, approveLabel = "批准", rejectLabel = "拒绝" }: ArtifactReviewProps) {
  const [versionId, setVersionId] = useState(versions.at(-1)?.id ?? artifact.version ?? "current"); const active = versions.find((version) => version.id === versionId) ?? versions.find((version) => version.id === artifact.version) ?? versions.at(-1);
  return <section className="ax-artifact-review" aria-label={"审阅 " + artifact.title}><ReviewPanel title={artifact.title} subtitle={[artifact.kind, active?.label ?? artifact.version].filter(Boolean).join(" · ")} status={artifact.status ?? "pending"} actions={versions.length ? <div className="ax-artifact-review__versions" role="group" aria-label="版本切换">{versions.map((version) => <button key={version.id} type="button" aria-pressed={version.id === active?.id} onClick={() => setVersionId(version.id)}>{version.label}</button>)}</div> : undefined}><div className="ax-artifact-review__preview">{active?.content ?? preview ?? (active?.status ? <Badge tone="neutral">{active.status}</Badge> : <EmptyState title="等待预览" icon="file" />)}</div>{changes ? <div className="ax-artifact-review__changes">{changes}</div> : null}<div className="ax-artifact-review__actions">{onRequestChanges ? <Button size="sm" disabled={busy} onClick={() => onRequestChanges(artifact.id)}>请求修改</Button> : null}{onReject ? <Button size="sm" variant="danger" disabled={busy} onClick={() => onReject(artifact.id)}>{rejectLabel}</Button> : null}{onApprove ? <Button size="sm" variant="primary" disabled={busy} loading={busy} onClick={() => onApprove(artifact.id)}>{approveLabel}</Button> : null}</div></ReviewPanel></section>;
}

export function ReviewPanel({ title, subtitle, status, actions, children, className }: { title: ReactNode; subtitle?: ReactNode; status?: string; actions?: ReactNode; children: ReactNode; className?: string }) {
  return <article className={cx("ax-review-panel", className)}><header><div><h2>{title}</h2>{subtitle ? <p>{subtitle}</p> : null}</div>{actions}{status ? <Badge tone={status === "approved" ? "success" : status === "rejected" ? "danger" : status === "changes_requested" ? "warning" : "info"}>{status === "approved" ? "已批准" : status === "rejected" ? "已拒绝" : status === "changes_requested" ? "需要修改" : "等待审阅"}</Badge> : null}</header><div className="ax-review-panel__content">{children}</div></article>;
}

export interface ReceiptEntry { label: string; value: unknown; }
function receiptStatus(status: string): { icon: "circle-check" | "alert-triangle" | "circle-x" | "clock" | "info"; tone: "success" | "danger" | "neutral" | "warning" } {
  const value = status.trim().toLowerCase();
  if (["success", "successful", "complete", "completed", "approved", "完成", "已记录", "已批准", "通过"].includes(value)) return { icon: "circle-check", tone: "success" };
  if (["error", "failed", "failure", "rejected", "失败", "已拒绝", "错误"].includes(value)) return { icon: "alert-triangle", tone: "danger" };
  if (["cancel", "cancelled", "canceled", "取消", "已取消"].includes(value)) return { icon: "circle-x", tone: "neutral" };
  if (["pending", "waiting", "等待", "待处理", "等待选择"].includes(value)) return { icon: "clock", tone: "warning" };
  return { icon: "info", tone: "neutral" };
}
export function DeliveryReceipt({ title = "交付回执", status = "完成", issuedAt, entries = [], items = [], className }: { title?: ReactNode; status?: string; issuedAt?: string; entries?: readonly ReceiptEntry[]; items?: readonly string[]; className?: string }) {
  const presentation = receiptStatus(status);
  return <section className={cx("ax-delivery-receipt", className)} aria-label={typeof title === "string" ? title : "交付回执"}><header><div><Icon name={presentation.icon} size={20} /><h3>{title}</h3></div><Badge tone={presentation.tone}>{status}</Badge></header>{issuedAt ? <time>{issuedAt}</time> : null}{items.length ? <ul>{items.map((item, index) => <li key={index}>{item}</li>)}</ul> : null}{entries.length ? <dl>{entries.map((entry, index) => <div key={entry.label + index}><dt>{entry.label}</dt><dd>{typeof entry.value === "object" ? formatStructuredValue(entry.value) : String(entry.value)}</dd></div>)}</dl> : null}</section>;
}
export type { ReceiptEntry as ReceiptField };

