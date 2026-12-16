/**
 * @file vue.ts
 * @author zhaoxiaowei
 * @date 2026/12/15
 * @responsibility Render validated Axiom UI documents through a closed native Vue component map.
 */
import { defineComponent, h, useId, type PropType, type VNode } from "vue";
import {
  ActionRegistry, displayText as asText, fieldValue, isActionReference, pathOf, updateField, validateDocument,
  type ActionReference, type UiDocument, type UiNode,
} from "./index.js";
import {
  AxiomAlert, AxiomApprovalRequest, AxiomArtifact, AxiomBadge, AxiomButton, AxiomCard, AxiomCitation, AxiomDataTable,
  AxiomInput, AxiomSelect, AxiomStatistic, AxiomToolCall,
} from "@ujnzxw/axiom-vue";

const asRecord = (value: unknown): Record<string, unknown> => (typeof value === "object" && value !== null && !Array.isArray(value) ? value as Record<string, unknown> : {});
const asTone = (value: unknown, fallback: "neutral" | "info" = "neutral") => (value === "brand" || value === "success" || value === "warning" || value === "danger" || value === "info" || value === "accent" || value === "neutral" ? value : fallback);
const asAlertTone = (value: unknown): "success" | "warning" | "danger" | "info" => (value === "success" || value === "warning" || value === "danger" ? value : "info");

/** Vue 渲染器与 React 共用协议校验和动作注册表，但只创建原生 VNode。 */
export const AxiomDocumentView = defineComponent({
  name: "AxiomDocumentView",
  props: {
    document: { type: Object as PropType<UiDocument>, required: true },
    actions: { type: Object as PropType<ActionRegistry>, default: () => new ActionRegistry() },
    state: Object as PropType<Record<string, unknown>>,
    onStateChange: Function as PropType<(next: Record<string, unknown>) => void>,
    onActionError: Function as PropType<(error: unknown) => void>,
  },
  setup(props) {
    const scope = useId();
    const run = (reference: ActionReference) => {
      if (!props.actions.has(reference.action)) { props.onActionError?.(new Error("Action unavailable: " + reference.action)); return; }
      void props.actions.dispatch(reference, props.state ?? props.document.state ?? {}).catch((error: unknown) => props.onActionError?.(error));
    };
    const renderNode = (node: UiNode, state: Record<string, unknown>): VNode => {
      const p = node.props ?? {};
      const children = (node.children ?? []).map((child) => renderNode(child, state));
      switch (node.type) {
        case "Stack": return h("div", { class: "ax-stack" + (p.tone === "compact" ? " ax-stack--sm" : "") }, children);
        case "Group": return h("div", { class: "ax-cluster" }, children);
        case "Text": return h("p", { class: "ax-typography " + (p.muted ? "ax-typography--caption" : "ax-typography--body") }, [fieldValue(p, state), ...children]);
        case "Heading": return h(p.level === 1 ? "h1" : p.level === 2 ? "h2" : "h3", { class: "ax-typography " + (p.level === 1 ? "ax-typography--page-title" : "ax-typography--section-title") }, asText(p.text, state));
        case "Card": return h(AxiomCard, {}, { default: () => [h("strong", asText(p.title, state)), p.description ? h("p", asText(p.description, state)) : null, ...children] });
        case "Button": {
          const reference = isActionReference(p.action) ? p.action : undefined;
          return h(AxiomButton, { variant: p.variant === "primary" ? "primary" : p.variant === "danger" ? "danger" : "secondary", disabled: p.disabled === true || !reference || !props.actions.has(reference.action), onClick: () => { if (reference) run(reference); } }, () => asText(p.label, state));
        }
        case "Input":
        case "Select": {
          const path = pathOf(p.bind); const controlId = scope + "-" + node.id + "-control";
          const attrs = {
            id: controlId, name: asText(p.name, state), modelValue: fieldValue(p, state), disabled: !path || !props.onStateChange,
            "onUpdate:modelValue": (value: string) => {
              if (!path || !props.onStateChange) return;
              try { props.onStateChange(updateField(state, path, value)); } catch (error) { props.onActionError?.(error); }
            },
          };
          const options = Array.isArray(p.options) ? p.options.filter((option): option is string => typeof option === "string") : [];
          return h("div", { class: "ax-field" }, [
            h("label", { class: "ax-label", for: controlId }, asText(p.label, state)),
            node.type === "Input"
              ? h(AxiomInput, { ...attrs, placeholder: asText(p.placeholder, state) })
              : h(AxiomSelect, attrs, () => [h("option", { value: "" }, "请选择"), ...options.map((option) => h("option", { key: option, value: option }, option))]),
          ]);
        }
        case "Badge": return h(AxiomBadge, { tone: asTone(p.tone) }, () => asText(p.label, state));
        case "Alert": return h(AxiomAlert, { tone: asAlertTone(p.tone), title: asText(p.title, state) }, () => [asText(p.text, state), ...children]);
        case "Status": return h("span", { class: "ax-status" }, asText(p.label ?? p.state, state));
        case "Metric": return h(AxiomStatistic, { label: asText(p.label, state), value: asText(p.value, state), ...(p.delta ? { delta: asText(p.delta, state) } : {}) });
        case "Table": {
          const rows = (Array.isArray(p.rows) ? p.rows : []).map(asRecord);
          const columns = (Array.isArray(p.columns) ? p.columns : []).map((item, index) => { const column = asRecord(item); return { key: String(column.key ?? index), header: String(column.header ?? column.key ?? "") }; });
          return h(AxiomDataTable, { rows, columns, caption: asText(p.caption, state) || "数据表", rowKey: (_row: Record<string, unknown>, index: number) => String(index) });
        }
        case "ToolCall": return h(AxiomToolCall, { state: p.state === "success" || p.state === "error" || p.state === "waiting" ? p.state : "running", name: asText(p.name, state), summary: asText(p.summary, state), ...(p.detail ? { detail: asText(p.detail, state) } : {}) });
        case "ApprovalRequest": {
          const approve = isActionReference(p.approveAction) ? p.approveAction : undefined;
          const reject = isActionReference(p.rejectAction) ? p.rejectAction : undefined;
          return h(AxiomApprovalRequest, { title: asText(p.title, state), approveDisabled: !approve || !props.actions.has(approve.action), rejectDisabled: !reject || !props.actions.has(reject.action), onApprove: () => { if (approve) run(approve); }, onReject: () => { if (reject) run(reject); } }, () => [asText(p.detail, state), ...children]);
        }
        case "Artifact": return h(AxiomArtifact, { title: asText(p.title, state), ...(p.meta ? { meta: asText(p.meta, state) } : {}), icon: p.icon === "file" || p.icon === "terminal" || p.icon === "database" ? p.icon : "file" }, { default: () => children });
        case "Citation": return h(AxiomCitation, { index: asText(p.index, state), ...(p.title ? { title: asText(p.title, state) } : {}), ...(p.href ? { href: asText(p.href, state) } : {}) });
        case "Divider": return h("hr", { class: "ax-divider" });
        default: return h("div", { class: "ax-alert ax-alert--warning", role: "status" }, "未知组件已安全降级。");
      }
    };
    return () => {
      const validation = validateDocument(props.document);
      if (!validation.valid) return h("div", { class: "ax-alert ax-alert--danger", role: "alert" }, "界面描述未通过验证：" + validation.errors.slice(0, 4).join("；"));
      return h("div", { class: "ax-root ax-stack", "data-axiom-render-version": props.document.version }, [
        renderNode(props.document.root, props.state ?? props.document.state ?? {}),
        props.document.streaming ? h("div", { class: "ax-alert" }, "内容正在传输") : null,
      ]);
    };
  },
});

export function createVueRenderer() { return AxiomDocumentView; }
