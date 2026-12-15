/**
 * @file vue.ts
 * @author zhaoxiaowei
 * @date 2026/12/15
 * @responsibility Render validated Axiom UI documents through a closed Vue component map.
 */
import { defineComponent, h, type PropType, type VNode } from "vue";
import { ActionRegistry, isActionReference, resolveBinding, validateDocument, type ActionReference, type BoundValue, type UiDocument, type UiNode } from "./index.js";
import { AxiomAlert, AxiomApprovalRequest, AxiomArtifact, AxiomBadge, AxiomButton, AxiomCard, AxiomInput, AxiomSelect, AxiomStatistic } from "@ujnzxw/axiom-vue";

const text = (value: unknown, state: Record<string, unknown>) => { const resolved = typeof value === "object" && value !== null && "$bind" in value ? resolveBinding(value as BoundValue, state) : value; return resolved == null ? "" : String(resolved); };
const record = (value: unknown) => typeof value === "object" && value !== null && !Array.isArray(value) ? value as Record<string, unknown> : {};

export const AxiomDocumentView = defineComponent({
  name: "AxiomDocumentView", props: { document: { type: Object as PropType<UiDocument>, required: true }, actions: { type: Object as PropType<ActionRegistry>, default: () => new ActionRegistry() }, state: Object, onStateChange: Function, onActionError: Function },
  setup(props) {
    const run = (reference: ActionReference) => { if (!props.actions.has(reference.action)) { (props.onActionError as ((error: unknown) => void) | undefined)?.(new Error(`Action unavailable: ${reference.action}`)); return; } void props.actions.dispatch(reference, (props.state ?? props.document.state ?? {})).catch((error: unknown) => (props.onActionError as ((error: unknown) => void) | undefined)?.(error)); };
    const renderNode = (node: UiNode, state: Record<string, unknown>): VNode => { const p = node.props ?? {}; const children = (node.children ?? []).map((child) => renderNode(child, state)); switch (node.type) {
      case "Stack": return h("div", { class: "ax-stack" }, children);
      case "Group": return h("div", { class: "ax-cluster" }, children);
      case "Text": return h("p", { class: "ax-typography" }, [text(p.text, state), ...children]);
      case "Heading": return h("h2", { class: "ax-typography ax-typography--section-title" }, text(p.text, state));
      case "Card": return h(AxiomCard, {}, { default: () => [h("strong", text(p.title, state)), p.description ? h("p", text(p.description, state)) : null, ...children] });
      case "Button": { const ref = isActionReference(p.action) ? p.action : undefined; return h(AxiomButton, { variant: p.variant === "primary" ? "primary" : "secondary", disabled: p.disabled === true || !ref || !props.actions.has(ref.action), onClick: () => ref && run(ref) }, () => text(p.label, state)); }
      case "Input": return h("label", { class: "ax-field" }, [h("span", { class: "ax-label" }, text(p.label, state)), h(AxiomInput, { name: text(p.name, state), modelValue: text(p.value, state), placeholder: text(p.placeholder, state) })]);
      case "Select": { const options = Array.isArray(p.options) ? p.options.filter((value): value is string => typeof value === "string") : []; return h("label", { class: "ax-field" }, [h("span", { class: "ax-label" }, text(p.label, state)), h(AxiomSelect, { name: text(p.name, state), modelValue: text(p.value, state) }, () => [h("option", { value: "" }, "请选择"), ...options.map((option) => h("option", { value: option }, option))])]); }
      case "Badge": return h(AxiomBadge, { tone: p.tone === "success" || p.tone === "warning" || p.tone === "danger" || p.tone === "info" || p.tone === "brand" || p.tone === "accent" ? p.tone : "neutral" }, () => text(p.label, state));
      case "Alert": return h(AxiomAlert, { tone: p.tone === "success" || p.tone === "warning" || p.tone === "danger" ? p.tone : "info", title: text(p.title, state) }, () => text(p.text, state));
      case "Status": return h("span", { class: "ax-status" }, text(p.label ?? p.state, state));
      case "Metric": return h(AxiomStatistic, { label: text(p.label, state), value: text(p.value, state), ...(p.delta ? { delta: text(p.delta, state) } : {}) });
      case "ToolCall": return h("details", { class: "ax-tool-call" }, [h("summary", { class: "ax-tool-call__summary" }, [h("span", { class: "ax-tool-call__name" }, text(p.name, state)), h("span", text(p.summary, state))]), p.detail ? h("div", { class: "ax-tool-call__body" }, text(p.detail, state)) : null]);
      case "ApprovalRequest": { const approve = isActionReference(p.approveAction) ? p.approveAction : undefined; const reject = isActionReference(p.rejectAction) ? p.rejectAction : undefined; return h(AxiomApprovalRequest, { title: text(p.title, state), onApprove: () => approve && run(approve), onReject: () => reject && run(reject) }, () => text(p.detail, state)); }
      case "Artifact": return h(AxiomArtifact, { title: text(p.title, state), ...(p.meta ? { meta: text(p.meta, state) } : {}) }, { default: () => children });
      case "Divider": return h("hr", { class: "ax-divider" });
      default: return h("div", { class: "ax-alert ax-alert--warning", role: "status" }, "未知组件已安全降级。");
    } };
    return () => { const validation = validateDocument(props.document); if (!validation.valid) return h("div", { class: "ax-alert ax-alert--danger", role: "alert" }, `界面描述未通过验证：${validation.errors.slice(0, 4).join("；")}`); return h("div", { class: "ax-root ax-stack", "data-axiom-render-version": props.document.version }, [renderNode(props.document.root, props.state ?? props.document.state ?? {}), props.document.streaming ? h("div", { class: "ax-alert" }, "内容正在传输") : null]); };
  },
});
export function createVueRenderer() { return AxiomDocumentView; }
export { record };
