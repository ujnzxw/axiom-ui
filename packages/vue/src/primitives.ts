/**
 * @file primitives.ts
 * @author zhaoxiaowei
 * @date 2026/12/15
 * @responsibility Implement Axiom's Vue-native primitives through render functions, preserving Vue slots and events.
 */
import { defineComponent, h, mergeProps, nextTick, onBeforeUnmount, ref, watch, type PropType, type VNode } from "vue";
import { getIcon, type AxiomIconName } from "@ujnzxw/axiom-icons";

type Tone = "neutral" | "brand" | "success" | "warning" | "danger" | "info" | "accent";
type ControlSize = "xs" | "sm" | "md" | "lg";
const cls = (...values: Array<string | false | undefined>) => values.filter(Boolean).join(" ");

export const AxiomIcon = defineComponent({
  name: "AxiomIcon", inheritAttrs: false,
  props: { name: { type: String as PropType<AxiomIconName>, required: true }, size: { type: Number, default: 18 }, label: String },
  setup(props, { attrs }) { return () => { const icon = getIcon(props.name); return h("svg", mergeProps({ class: "ax-icon", width: props.size, height: props.size, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", "stroke-width": 1.75, "stroke-linecap": "round", "stroke-linejoin": "round", role: props.label ? "img" : undefined, "aria-label": props.label, "aria-hidden": props.label ? undefined : "true" }, attrs), [icon.circles?.map(([cx, cy, r], i) => h("circle", { key: `c${i}`, cx, cy, r })), ...icon.paths.map((d, i) => h("path", { key: `p${i}`, d }))]); }; },
});

export const AxiomButton = defineComponent({
  name: "AxiomButton", inheritAttrs: false,
  props: { variant: { type: String as PropType<"primary"|"secondary"|"ghost"|"subtle"|"danger"|"outline">, default: "secondary" }, size: { type: String as PropType<ControlSize>, default: "md" }, loading: Boolean, block: Boolean, icon: String as PropType<AxiomIconName>, disabled: Boolean, type: { type: String as PropType<"button"|"submit"|"reset">, default: "button" } },
  emits: ["click"],
  setup(props, { slots, attrs, emit }) { return () => h("button", mergeProps(attrs, { type: props.type, class: cls("ax-button", `ax-button--${props.variant}`, `ax-button--${props.size}`, props.block && "ax-button--block"), disabled: props.disabled || props.loading, "aria-busy": props.loading || undefined, onClick: (event: MouseEvent) => emit("click", event) }), [props.loading ? h("span", { class: "ax-spinner", "aria-hidden": "true" }) : props.icon ? h(AxiomIcon, { name: props.icon }) : null, slots.default?.()]); },
});

export const AxiomIconButton = defineComponent({
  name: "AxiomIconButton", inheritAttrs: false,
  props: { icon: { type: String as PropType<AxiomIconName>, required: true }, label: { type: String, required: true }, variant: { type: String, default: "ghost" }, size: { type: String as PropType<ControlSize>, default: "md" }, loading: Boolean, disabled: Boolean },
  emits: ["click"],
  setup(props, { attrs, emit }) { return () => h(AxiomButton, mergeProps(attrs, { variant: props.variant, size: props.size, loading: props.loading, disabled: props.disabled, class: "ax-icon-button", "aria-label": props.label, title: props.label, onClick: (event: MouseEvent) => emit("click", event) }), () => props.loading ? null : h(AxiomIcon, { name: props.icon })); },
});

export const AxiomCard = defineComponent({ name: "AxiomCard", inheritAttrs: false, props: { interactive: Boolean, flat: Boolean }, setup(props, { slots, attrs }) { return () => h("article", mergeProps(attrs, { class: cls("ax-card", props.interactive && "ax-card--interactive", props.flat && "ax-card--flat") }), [slots.header ? h("header", { class: "ax-card__header" }, slots.header()) : null, h("div", { class: "ax-card__body" }, slots.default?.()), slots.footer ? h("footer", { class: "ax-card__footer" }, slots.footer()) : null]); } });
export const AxiomBadge = defineComponent({ name: "AxiomBadge", props: { tone: { type: String as PropType<Tone>, default: "neutral" }, tag: Boolean }, setup(props, { slots, attrs }) { return () => h("span", mergeProps(attrs, { class: cls(props.tag ? "ax-tag" : "ax-badge", `ax-${props.tag ? "tag" : "badge"}--${props.tone}`) }), slots.default?.()); } });
export const AxiomAlert = defineComponent({ name: "AxiomAlert", props: { tone: { type: String as PropType<Tone>, default: "info" }, title: String }, setup(props, { slots, attrs }) { return () => h("div", mergeProps(attrs, { role: props.tone === "danger" || props.tone === "warning" ? "alert" : "status", class: cls("ax-alert", `ax-alert--${props.tone}`) }), [h(AxiomIcon, { name: props.tone === "danger" || props.tone === "warning" ? "alert-triangle" : props.tone === "success" ? "circle-check" : "info" }), h("div", [props.title ? h("strong", props.title) : null, slots.default?.()])]); } });

export const AxiomCardHeader = defineComponent({ name: "AxiomCardHeader", setup(_, { slots, attrs }) { return () => h("header", mergeProps(attrs, { class: "ax-card__header" }), slots.default?.()); } });
export const AxiomCardBody = defineComponent({ name: "AxiomCardBody", setup(_, { slots, attrs }) { return () => h("div", mergeProps(attrs, { class: "ax-card__body" }), slots.default?.()); } });
export const AxiomCardFooter = defineComponent({ name: "AxiomCardFooter", setup(_, { slots, attrs }) { return () => h("footer", mergeProps(attrs, { class: "ax-card__footer" }), slots.default?.()); } });

export const AxiomInput = defineComponent({
  name: "AxiomInput", inheritAttrs: false, props: { modelValue: { type: [String, Number], default: "" }, size: { type: String as PropType<ControlSize>, default: "md" }, invalid: Boolean, prefix: String, suffix: String }, emits: ["update:modelValue", "keydown"],
  setup(props, { attrs, emit }) { return () => { const input = h("input", mergeProps(attrs, { class: cls("ax-input", props.size !== "md" && `ax-input--${props.size}`), value: props.modelValue, "aria-invalid": props.invalid || undefined, onInput: (event: Event) => emit("update:modelValue", (event.target as HTMLInputElement).value) })); return props.prefix || props.suffix ? h("div", { class: "ax-input-group" }, [props.prefix ? h("span", { class: "ax-input-group__prefix" }, props.prefix) : null, input, props.suffix ? h("span", { class: "ax-input-group__suffix" }, props.suffix) : null]) : input; }; },
});
export const AxiomTextarea = defineComponent({ name: "AxiomTextarea", inheritAttrs: false, props: { modelValue: { type: String, default: "" }, invalid: Boolean }, emits: ["update:modelValue"], setup(props, { attrs, emit }) { return () => h("textarea", mergeProps(attrs, { class: "ax-textarea", value: props.modelValue, "aria-invalid": props.invalid || undefined, onInput: (event: Event) => emit("update:modelValue", (event.target as HTMLTextAreaElement).value) })); } });
export const AxiomSelect = defineComponent({ name: "AxiomSelect", inheritAttrs: false, props: { modelValue: { type: [String, Number], default: "" }, invalid: Boolean }, emits: ["update:modelValue"], setup(props, { attrs, slots, emit }) { return () => h("select", mergeProps(attrs, { class: "ax-select", value: props.modelValue, "aria-invalid": props.invalid || undefined, onChange: (event: Event) => emit("update:modelValue", (event.target as HTMLSelectElement).value) }), slots.default?.()); } });
export const AxiomSwitch = defineComponent({ name: "AxiomSwitch", inheritAttrs: false, props: { modelValue: Boolean, label: String }, emits: ["update:modelValue"], setup(props, { attrs, emit }) { return () => h("label", mergeProps(attrs, { class: "ax-switch" }), [h("input", { type: "checkbox", role: "switch", checked: props.modelValue, onChange: (event: Event) => emit("update:modelValue", (event.target as HTMLInputElement).checked) }), h("span", { class: "ax-switch__track", "aria-hidden": "true" }), h("span", props.label)]); } });

export const AxiomNav = defineComponent({ name: "AxiomNav", props: { items: { type: Array as PropType<Array<{ id: string; label: string; icon?: AxiomIconName; active?: boolean }>>, default: () => [] } }, emits: ["select"], setup(props, { emit }) { return () => h("nav", { class: "ax-nav", "aria-label": "主导航" }, props.items.map((item) => h("button", { key: item.id, type: "button", class: "ax-nav-item", "aria-current": item.active ? "page" : undefined, onClick: () => emit("select", item.id) }, [item.icon ? h(AxiomIcon, { name: item.icon }) : null, item.label]))); } });
export const AxiomSpinner = defineComponent({ name: "AxiomSpinner", props: { label: { type: String, default: "正在加载" } }, setup(props) { return () => h("span", { role: "status", class: "ax-spinner", "aria-label": props.label }); } });
export const AxiomSkeleton = defineComponent({ name: "AxiomSkeleton", props: { width: String, height: String }, setup(props, { attrs }) { return () => h("span", mergeProps(attrs, { class: "ax-skeleton", "aria-hidden": "true", style: { display: "block", width: props.width ?? "100%", height: props.height ?? "1rem" } })); } });
export const AxiomProgress = defineComponent({ name: "AxiomProgress", props: { value: { type: Number, default: undefined }, label: { type: String, default: "进度" } }, setup(props) { return () => { const indeterminate = props.value === undefined; const bounded = Math.max(0, Math.min(100, props.value ?? 0)); return h("div", { class: cls("ax-progress", indeterminate && "ax-progress--indeterminate"), role: "progressbar", "aria-label": props.label, "aria-valuenow": indeterminate ? undefined : bounded, "aria-valuemin": 0, "aria-valuemax": 100 }, [h("div", { class: "ax-progress__bar", style: { width: indeterminate ? undefined : `${bounded}%` } })]); }; } });

export const AxiomEmptyState = defineComponent({ name: "AxiomEmptyState", props: { title: { type: String, required: true }, description: String, icon: { type: String as PropType<AxiomIconName>, default: "layers" } }, setup(props, { slots }) { return () => h("div", { class: "ax-empty" }, [h(AxiomIcon, { name: props.icon, size: 24 }), h("div", { class: "ax-empty__title" }, props.title), props.description ? h("p", props.description) : null, slots.default?.()]); } });
export const AxiomDialog = defineComponent({ name: "AxiomDialog", props: { open: Boolean, title: { type: String, required: true } }, emits: ["close"], setup(props, { slots, emit }) { const dialog = ref<HTMLDialogElement | null>(null); let previous: HTMLElement | null = null; const restore = () => { if (dialog.value?.open) dialog.value.close(); previous?.focus(); previous = null; }; watch(() => props.open, async (open) => { if (open) { await nextTick(); const node = dialog.value; if (!node) return; previous = typeof document !== "undefined" && document.activeElement instanceof HTMLElement ? document.activeElement : null; if (!node.open) { if (typeof node.showModal === "function") node.showModal(); else node.setAttribute("open", ""); } } else restore(); }, { immediate: true, flush: "post" }); onBeforeUnmount(restore); return () => props.open ? h("dialog", { ref: dialog, class: "ax-dialog", "aria-label": props.title, style: { padding: 0 }, onCancel: (event: Event) => { event.preventDefault(); emit("close"); } }, [h("div", { class: "ax-dialog__header" }, [h("h2", { class: "ax-typography--section-title" }, props.title), h(AxiomIconButton, { icon: "x", label: "关闭", size: "sm", onClick: () => emit("close") })]), h("div", { class: "ax-dialog__body" }, slots.default?.()), slots.footer ? h("div", { class: "ax-dialog__footer" }, slots.footer()) : null]) : null; } });

export interface VNodeChild { readonly children?: VNode }
