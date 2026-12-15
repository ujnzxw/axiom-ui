/**
 * @file react.tsx
 * @author zhaoxiaowei
 * @date 2026/12/15
 * @responsibility Render validated Axiom UI documents through a closed React component map.
 */
import { Component, type ErrorInfo, type ReactNode } from "react";
import { ActionRegistry, isActionReference, resolveBinding, validateDocument, type ActionReference, type BoundValue, type UiDocument, type UiNode } from "./index.js";
import { Alert, ApprovalRequest, Artifact, Badge, Button, Card, Citation, Composer, DataTable, Divider, Icon, Input, Select, Skeleton, Statistic, ToolCall, Typography } from "@ujnzxw/axiom-react";

export interface AxiomDocumentViewProps { document: UiDocument; actions?: ActionRegistry; state?: Record<string, unknown>; onStateChange?: (next: Record<string, unknown>) => void; onActionError?: (error: unknown) => void; }
class RenderBoundary extends Component<{ children: ReactNode; fallback: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError(): { failed: boolean } { return { failed: true }; }
  componentDidCatch(_error: Error, _info: ErrorInfo): void { /* The fallback remains visible; callers can attach telemetry at the boundary. */ }
  render(): ReactNode { return this.state.failed ? this.props.fallback : this.props.children; }
}

function asText(value: unknown, state: Record<string, unknown>): string {
  const resolved = typeof value === "string" ? value : typeof value === "object" && value !== null && "$bind" in value ? resolveBinding(value as BoundValue, state) : value;
  return resolved == null ? "" : String(resolved);
}
function asRecord(value: unknown): Record<string, unknown> { return typeof value === "object" && value !== null && !Array.isArray(value) ? value as Record<string, unknown> : {}; }
function childrenOf(node: UiNode, renderNode: (node: UiNode) => ReactNode): ReactNode[] { return (node.children ?? []).map((child) => renderNode(child)); }

export function AxiomDocumentView({ document, actions = new ActionRegistry(), state: override, onStateChange, onActionError }: AxiomDocumentViewProps) {
  const state = override ?? document.state ?? {};
  const run = (reference: ActionReference) => { if (!actions.has(reference.action)) { onActionError?.(new Error(`Action unavailable: ${reference.action}`)); return; } void actions.dispatch(reference, state).catch((error: unknown) => onActionError?.(error)); };
  const renderNode = (node: UiNode): ReactNode => {
    const p = node.props ?? {}; const children = childrenOf(node, renderNode);
    switch (node.type) {
      case "Stack": return <div key={node.id} className={`ax-stack${p.tone === "compact" ? " ax-stack--sm" : ""}`}>{children}</div>;
      case "Group": return <div key={node.id} className="ax-cluster">{children}</div>;
      case "Text": return <Typography key={node.id} variant={p.muted ? "caption" : "body"}>{asText(p.text, state)}{children}</Typography>;
      case "Heading": return <Typography key={node.id} as={(p.level === 1 ? "h1" : p.level === 2 ? "h2" : "h3")} variant={p.level === 1 ? "page-title" : "section-title"}>{asText(p.text, state)}</Typography>;
      case "Card": return <Card key={node.id} className="ax-card__body ax-stack ax-stack--sm"><Typography variant="section-title">{asText(p.title, state)}</Typography>{p.description ? <Typography variant="caption">{asText(p.description, state)}</Typography> : null}{children}</Card>;
      case "Button": { const reference = isActionReference(p.action) ? p.action : undefined; return <Button key={node.id} variant={p.variant === "primary" ? "primary" : p.variant === "danger" ? "danger" : "secondary"} disabled={p.disabled === true || !reference || !actions.has(reference.action)} onClick={() => reference && run(reference)}>{asText(p.label, state)}</Button>; }
      case "Input": { const bind = p.bind as BoundValue | undefined; const value = bind?.$bind ? asText(bind, state) : asText(p.value, state); return <label key={node.id} className="ax-field"><span className="ax-label">{asText(p.label, state)}</span><Input name={asText(p.name, state)} value={value} placeholder={asText(p.placeholder, state)} onChange={(event) => { if (!bind?.$bind || !/^[a-zA-Z][a-zA-Z0-9_.-]{0,79}$/.test(bind.$bind)) return; onStateChange?.({ ...state, [bind.$bind.split(".")[0]!]: { ...asRecord(state[bind.$bind.split(".")[0]!]), [bind.$bind.split(".").slice(1).join(".") || "value"]: event.target.value } }); }} /></label>; }
      case "Select": { const options = Array.isArray(p.options) ? p.options.filter((item): item is string => typeof item === "string") : []; return <label key={node.id} className="ax-field"><span className="ax-label">{asText(p.label, state)}</span><Select name={asText(p.name, state)} value={asText(p.value, state)}><option value="">请选择</option>{options.map((option) => <option key={option} value={option}>{option}</option>)}</Select></label>; }
      case "Badge": return <Badge key={node.id} tone={p.tone === "success" || p.tone === "warning" || p.tone === "danger" || p.tone === "info" || p.tone === "brand" || p.tone === "accent" ? p.tone : "neutral"}>{asText(p.label, state)}</Badge>;
      case "Alert": return <Alert key={node.id} tone={p.tone === "success" || p.tone === "warning" || p.tone === "danger" ? p.tone : "info"} title={asText(p.title, state)}>{asText(p.text, state)}{children}</Alert>;
      case "Status": return <span key={node.id} className="ax-status">{asText(p.label ?? p.state, state)}</span>;
      case "Metric": return <Statistic key={node.id} label={asText(p.label, state)} value={asText(p.value, state)} {...(p.delta ? { delta: asText(p.delta, state) } : {})} />;
      case "Table": { const rows = Array.isArray(p.rows) ? p.rows.map(asRecord) : []; const columns = Array.isArray(p.columns) ? p.columns.map((item) => asRecord(item)) : []; return <DataTable<Record<string, unknown>> key={node.id} caption={asText(p.caption, state) || "数据表"} rows={rows} rowKey={(_row, index) => String(index)} columns={columns.map((column, index) => ({ key: String(column.key ?? index), header: String(column.header ?? column.key ?? ""), cell: (row: Record<string, unknown>) => String(row[String(column.key ?? index)] ?? "") }))} />; }
      case "ToolCall": return <ToolCall key={node.id} name={asText(p.name, state)} state={p.state === "success" || p.state === "error" || p.state === "waiting" ? p.state : "running"} summary={asText(p.summary, state)} {...(p.detail ? { detail: asText(p.detail, state) } : {})} />;
      case "ApprovalRequest": { const approve = isActionReference(p.approveAction) ? p.approveAction : undefined; const reject = isActionReference(p.rejectAction) ? p.rejectAction : undefined; return <ApprovalRequest key={node.id} title={asText(p.title, state)} onApprove={() => approve && run(approve)} onReject={() => reject && run(reject)}>{asText(p.detail, state)}{children}</ApprovalRequest>; }
      case "Artifact": return <Artifact key={node.id} title={asText(p.title, state)} {...(p.meta ? { meta: asText(p.meta, state) } : {})} icon={p.icon === "file" || p.icon === "terminal" || p.icon === "database" ? p.icon : "file"}>{children}</Artifact>;
      case "Citation": return <Citation key={node.id} index={asText(p.index, state)} {...(p.href ? { href: asText(p.href, state) } : {})} {...(p.title ? { title: asText(p.title, state) } : {})} />;
      case "Divider": return <Divider key={node.id} />;
      default: return <Alert key={node.id} tone="warning">未知组件已安全降级。</Alert>;
    }
  };
  const validation = validateDocument(document);
  if (!validation.valid) return <Alert tone="danger" title="界面描述未通过验证">{validation.errors.slice(0, 4).join("；")}</Alert>;
  return <div className="ax-root ax-stack" data-axiom-render-version={document.version}><RenderBoundary fallback={<Alert tone="danger">此部分暂时无法显示，请重试。</Alert>}>{renderNode(document.root)}</RenderBoundary>{document.streaming ? <div className="ax-cluster"><Skeleton width="5rem" height="0.8rem" /><Typography variant="caption">内容正在传输</Typography></div> : null}</div>;
}

export function createReactRenderer() { return AxiomDocumentView; }
export { Alert, Divider, Icon, Composer };
