/**
 * @file ai.ts
 * @author zhaoxiaowei
 * @date 2026/12/15
 * @responsibility Offer Vue-native AI components that render only states and events supplied by the runtime.
 */
import { defineComponent, h, mergeProps, type PropType } from "vue";
import { AxiomBadge, AxiomButton, AxiomIcon, AxiomIconButton } from "./primitives.js";
import type { AxiomIconName } from "@ujnzxw/axiom-icons";

const STATE_COPY = { processing: "正在处理", thinking: "正在思考", retrieving: "正在检索知识库", "reading-memory": "正在读取记忆", "writing-memory": "正在写入记忆", "calling-tool": "正在调用工具", "executing-command": "正在执行命令", "reading-file": "正在读取文件", "generating-file": "正在生成文件", "waiting-approval": "等待用户授权", "waiting-input": "等待用户补充信息", complete: "已完成", cancelled: "已取消", failed: "执行失败" } as const;
export type RuntimeState = keyof typeof STATE_COPY;
type Tone = "neutral" | "brand" | "success" | "warning" | "danger" | "info" | "accent";
const stateTone: Record<RuntimeState, Tone> = { processing: "brand", thinking: "brand", retrieving: "brand", "reading-memory": "brand", "writing-memory": "brand", "calling-tool": "brand", "executing-command": "brand", "reading-file": "brand", "generating-file": "brand", "waiting-approval": "warning", "waiting-input": "warning", complete: "success", cancelled: "neutral", failed: "danger" };

export const AxiomRuntimeStatus = defineComponent({
  name: "AxiomRuntimeStatus",
  props: { state: { type: String as PropType<RuntimeState>, required: true }, detail: String },
  setup(props) {
    return () => {
      const tone = stateTone[props.state];
      return h("span", { class: tone === "neutral" ? "ax-status" : "ax-status ax-status--" + tone, role: "status", "aria-live": "polite" }, [STATE_COPY[props.state], props.detail ? h("span", { class: "ax-text-muted" }, " · " + props.detail) : null]);
    };
  },
});

export const AxiomConversation = defineComponent({
  name: "AxiomConversation", inheritAttrs: false,
  setup(_, { slots, attrs }) { return () => h("section", mergeProps(attrs, { class: "ax-conversation", "aria-label": "对话" }), [h("div", { class: "ax-conversation__thread" }, slots.default?.())]); },
});

/** 默认消息只读取传入的作者和操作；unstyled 允许宿主接管全部视觉呈现。 */
export const AxiomMessage = defineComponent({
  name: "AxiomMessage", inheritAttrs: false,
  props: {
    role: { type: String as PropType<"user" | "assistant" | "system">, default: "assistant" }, author: String, meta: String, unstyled: Boolean,
    variant: { type: String as PropType<"default" | "compact">, default: "default" },
    contentClass: String, bodyClass: String, actionsClass: String,
  },
  setup(props, { slots, attrs }) {
    return () => {
      if (props.unstyled) return h("article", mergeProps(attrs, { "data-role": props.role, "data-variant": props.variant, "aria-label": props.author }), [
        slots.avatar?.(),
        h("div", { class: props.contentClass }, [
          slots.heading?.(), props.meta ? h("span", props.meta) : null,
          h("div", { class: props.bodyClass }, slots.default?.()),
          slots.actions ? h("div", { class: props.actionsClass }, slots.actions()) : null,
        ]),
      ]);
      return h("article", mergeProps(attrs, { class: "ax-message ax-message--" + props.role }), [
        h("header", { class: "ax-message__meta" }, [h("span", { class: "ax-message__author" }, props.author ?? (props.role === "user" ? "你" : props.role === "assistant" ? "助手" : "系统")), props.meta ? h("span", props.meta) : null]),
        h("div", { class: "ax-message__body" }, slots.default?.()),
        slots.actions ? h("footer", { class: "ax-message__actions" }, slots.actions()) : null,
      ]);
    };
  },
});

export const AxiomStreamingText = defineComponent({
  name: "AxiomStreamingText",
  props: { text: { type: String, required: true }, streaming: Boolean, label: { type: String, default: "回答内容" } },
  setup(props) { return () => h("div", { "aria-label": props.label, "aria-busy": props.streaming }, [props.text, props.streaming ? h("span", { class: "ax-streaming-text__cursor", "aria-hidden": "true" }) : null]); },
});

export const AxiomThinkingIndicator = defineComponent({
  name: "AxiomThinkingIndicator",
  props: { label: { type: String, default: "正在思考" } },
  setup(props) { return () => h("span", { class: "ax-thinking", role: "status" }, [h("span", { class: "ax-thinking__dots", "aria-hidden": "true" }, [h("i"), h("i"), h("i")]), h("span", props.label)]); },
});

/** 输入法组合期间不提交，Enter 提交、Shift+Enter 换行，忙碌时只保留停止操作。 */
export const AxiomComposer = defineComponent({
  name: "AxiomComposer", inheritAttrs: false,
  props: { modelValue: { type: String, default: "" }, busy: Boolean, disabled: Boolean, placeholder: { type: String, default: "写下问题，或描述要完成的工作" }, hint: String, sendLabel: { type: String, default: "发送" } },
  emits: ["update:modelValue", "submit", "stop"],
  setup(props, { attrs, slots, emit }) {
    let composing = false;
    const submit = () => { const value = props.modelValue.trim(); if (!value || props.busy || props.disabled) return; emit("submit", value); };
    return () => h("div", mergeProps(attrs, { class: "ax-composer" }), [
      h("textarea", {
        rows: 2, class: "ax-composer__textarea", value: props.modelValue, placeholder: props.placeholder, disabled: props.disabled, "aria-label": props.placeholder,
        onInput: (event: Event) => emit("update:modelValue", (event.target as HTMLTextAreaElement).value),
        onCompositionstart: () => { composing = true; }, onCompositionend: () => { composing = false; },
        onKeydown: (event: KeyboardEvent) => { const legacy = (event as KeyboardEvent & { keyCode?: number }).keyCode; if (event.key === "Enter" && !event.shiftKey && !composing && !event.isComposing && legacy !== 229) { event.preventDefault(); submit(); } },
      }),
      h("div", { class: "ax-composer__toolbar" }, [
        h("div", { class: "ax-composer__tools" }, [slots.tools?.(), props.hint ? h("span", { class: "ax-composer__status" }, props.hint) : null]),
        h("div", { class: "ax-composer__send" }, [slots.footer?.(), props.busy
          ? h(AxiomIconButton, { icon: "stop", label: "停止生成", size: "sm", onClick: () => emit("stop") })
          : h(AxiomIconButton, { icon: "send", label: props.sendLabel, variant: "primary", size: "sm", disabled: props.disabled || !props.modelValue.trim(), onClick: submit })]),
      ]),
    ]);
  },
});

export const AxiomToolCall = defineComponent({
  name: "AxiomToolCall",
  props: { name: { type: String, required: true }, state: { type: String as PropType<"running" | "success" | "error" | "waiting">, required: true }, summary: { type: String, required: true }, detail: String },
  setup(props) {
    const tone = (): Tone => props.state === "success" ? "success" : props.state === "error" ? "danger" : props.state === "waiting" ? "warning" : "brand";
    const label = () => props.state === "success" ? "完成" : props.state === "error" ? "失败" : props.state === "waiting" ? "等待" : "运行";
    return () => h("details", { class: "ax-tool-call", "data-state": props.state }, [
      h("summary", { class: "ax-tool-call__summary" }, [
        h(AxiomIcon, { name: "terminal", size: 16 }), h("span", { class: "ax-tool-call__name" }, props.name),
        h("span", { class: "ax-grow ax-truncate" }, props.summary), h(AxiomBadge, { tone: tone() }, () => label()),
      ]),
      props.detail ? h("div", { class: "ax-tool-call__body" }, props.detail) : null,
    ]);
  },
});

export const AxiomApprovalRequest = defineComponent({
  name: "AxiomApprovalRequest",
  props: { title: { type: String, required: true }, approveDisabled: Boolean, rejectDisabled: Boolean, approveLabel: { type: String, default: "允许" }, rejectLabel: { type: String, default: "拒绝" }, busy: Boolean },
  emits: ["approve", "reject"],
  setup(props, { slots, emit }) {
    return () => h("section", { class: "ax-approval", "aria-label": "授权请求" }, [
      h("div", { class: "ax-cluster" }, [h(AxiomIcon, { name: "shield-check" }), h("strong", { class: "ax-approval__title" }, props.title)]),
      h("div", { class: "ax-approval__detail" }, slots.default?.()),
      h("div", { class: "ax-approval__actions" }, [
        h(AxiomButton, { variant: "primary", size: "sm", loading: props.busy, disabled: props.approveDisabled, onClick: () => emit("approve") }, () => props.approveLabel),
        h(AxiomButton, { size: "sm", disabled: props.busy || props.rejectDisabled, onClick: () => emit("reject") }, () => props.rejectLabel),
      ]),
    ]);
  },
});

export const AxiomArtifact = defineComponent({
  name: "AxiomArtifact",
  props: { title: { type: String, required: true }, meta: String, icon: { type: String as PropType<AxiomIconName>, default: "file" } },
  setup(props, { slots }) {
    return () => h("article", { class: "ax-artifact" }, [
      h("header", { class: "ax-artifact__header" }, [h(AxiomIcon, { name: props.icon }), h("span", { class: "ax-artifact__title" }, props.title), slots.actions?.()]),
      props.meta ? h("span", { class: "ax-artifact__meta" }, props.meta) : null,
      slots.default ? h("div", { class: "ax-artifact__content" }, slots.default()) : null,
    ]);
  },
});

export const AxiomContextUsage = defineComponent({
  name: "AxiomContextUsage",
  props: { value: { type: Number, required: true }, limit: { type: Number, required: true }, label: { type: String, default: "上下文" } },
  setup(props) {
    return () => {
      const percent = props.limit > 0 ? Math.min(100, Math.round((props.value / props.limit) * 100)) : 0;
      return h("span", { class: "ax-usage", "data-level": percent >= 90 ? "danger" : percent >= 70 ? "warning" : "normal", "aria-label": props.label + "已使用 " + percent + "%" }, [
        h("span", { class: "ax-usage__meter" }, [h("i", { style: { width: percent + "%" } })]), h("span", { class: "ax-numeric" }, percent + "%"),
      ]);
    };
  },
});
