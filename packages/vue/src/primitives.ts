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
const iconForTone = (tone: Tone): AxiomIconName => tone === "danger" || tone === "warning" ? "alert-triangle" : tone === "success" ? "circle-check" : "info";

export const AxiomIcon = defineComponent({
  name: "AxiomIcon",
  inheritAttrs: false,
  props: { name: { type: String as PropType<AxiomIconName>, required: true }, size: { type: Number, default: 18 }, label: String },
  setup(props, { attrs }) {
    return () => {
      const icon = getIcon(props.name);
      const rootAttrs = mergeProps({
        class: "ax-icon", width: props.size, height: props.size, viewBox: "0 0 24 24", fill: icon.filled ? "currentColor" : "none", stroke: "currentColor",
        "stroke-width": 1.75, "stroke-linecap": "round", "stroke-linejoin": "round", role: props.label ? "img" : undefined,
        "aria-label": props.label, "aria-hidden": props.label ? undefined : "true",
      }, attrs);
      return h("svg", rootAttrs, [
        ...(icon.circles ?? []).map(([cx, cy, r], index) => h("circle", { key: "c" + index, cx, cy, r })),
        ...icon.paths.map((path, index) => h("path", { key: "p" + index, d: path })),
      ]);
    };
  },
});

export const AxiomButton = defineComponent({
  name: "AxiomButton",
  inheritAttrs: false,
  props: {
    variant: { type: String as PropType<"primary" | "secondary" | "ghost" | "subtle" | "danger" | "outline">, default: "secondary" },
    size: { type: String as PropType<ControlSize>, default: "md" },
    loading: Boolean, block: Boolean, unstyled: Boolean, spinnerClassName: String,
    icon: String as PropType<AxiomIconName>, disabled: Boolean,
    type: { type: String as PropType<"button" | "submit" | "reset">, default: "button" },
  },
  emits: ["click"],
  setup(props, { slots, attrs, emit }) {
    return () => h("button", mergeProps(attrs, {
      type: props.type,
      class: props.unstyled ? undefined : cls("ax-button", "ax-button--" + props.variant, "ax-button--" + props.size, props.block && "ax-button--block"),
      disabled: props.disabled || props.loading,
      "aria-busy": props.loading || (attrs["aria-busy"] as string | undefined),
      "data-loading": props.loading || undefined,
      onClick: (event: MouseEvent) => emit("click", event),
    }), [
      props.loading
        ? slots.loading?.() ?? h("span", { class: props.unstyled ? props.spinnerClassName : "ax-spinner", "aria-hidden": "true" })
        : props.icon ? h(AxiomIcon, { name: props.icon }) : null,
      slots.default?.(),
    ]);
  },
});

export const AxiomIconButton = defineComponent({
  name: "AxiomIconButton",
  inheritAttrs: false,
  props: {
    icon: { type: String as PropType<AxiomIconName>, required: true }, label: { type: String, required: true },
    variant: { type: String, default: "ghost" }, size: { type: String as PropType<ControlSize>, default: "md" },
    loading: Boolean, disabled: Boolean, unstyled: Boolean,
  },
  emits: ["click"],
  setup(props, { attrs, emit }) {
    return () => h(AxiomButton, mergeProps(attrs, {
      variant: props.variant, size: props.size, loading: props.loading, disabled: props.disabled, unstyled: props.unstyled,
      class: props.unstyled ? undefined : "ax-icon-button", "aria-label": props.label, title: props.label,
      onClick: (event: MouseEvent) => emit("click", event),
    }), () => props.loading ? null : h(AxiomIcon, { name: props.icon }));
  },
});

export const AxiomCard = defineComponent({
  name: "AxiomCard",
  inheritAttrs: false,
  props: { interactive: Boolean, flat: Boolean, classes: Object as PropType<{ header?: string; body?: string; footer?: string }> },
  setup(props, { slots, attrs }) {
    return () => h("article", mergeProps(attrs, { class: cls("ax-card", props.interactive && "ax-card--interactive", props.flat && "ax-card--flat") }), [
      slots.header ? h("header", { class: cls("ax-card__header", props.classes?.header) }, slots.header()) : null,
      h("div", { class: cls("ax-card__body", props.classes?.body) }, slots.default?.()),
      slots.footer ? h("footer", { class: cls("ax-card__footer", props.classes?.footer) }, slots.footer()) : null,
    ]);
  },
});

export const AxiomBadge = defineComponent({
  name: "AxiomBadge",
  inheritAttrs: false,
  props: { tone: { type: String as PropType<Tone>, default: "neutral" }, tag: Boolean, unstyled: Boolean },
  setup(props, { slots, attrs }) {
    return () => h("span", mergeProps(attrs, {
      class: props.unstyled ? undefined : cls(props.tag ? "ax-tag" : "ax-badge", "ax-" + (props.tag ? "tag" : "badge") + "--" + props.tone),
    }), () => slots.default?.());
  },
});

export const AxiomAlert = defineComponent({
  name: "AxiomAlert",
  props: { tone: { type: String as PropType<Tone>, default: "info" }, title: String },
  setup(props, { slots, attrs }) {
    return () => h("div", mergeProps(attrs, {
      role: props.tone === "danger" || props.tone === "warning" ? "alert" : "status",
      class: cls("ax-alert", "ax-alert--" + props.tone),
    }), [
      h(AxiomIcon, { name: iconForTone(props.tone) }),
      h("div", [props.title ? h("strong", props.title) : null, slots.default?.()]),
    ]);
  },
});

export const AxiomCardHeader = defineComponent({
  name: "AxiomCardHeader",
  setup(_, { slots, attrs }) { return () => h("header", mergeProps(attrs, { class: "ax-card__header" }), () => slots.default?.()); },
});
export const AxiomCardBody = defineComponent({
  name: "AxiomCardBody",
  setup(_, { slots, attrs }) { return () => h("div", mergeProps(attrs, { class: "ax-card__body" }), () => slots.default?.()); },
});
export const AxiomCardFooter = defineComponent({
  name: "AxiomCardFooter",
  setup(_, { slots, attrs }) { return () => h("footer", mergeProps(attrs, { class: "ax-card__footer" }), () => slots.default?.()); },
});

export const AxiomInput = defineComponent({
  name: "AxiomInput",
  inheritAttrs: false,
  props: { modelValue: { type: [String, Number], default: "" }, size: { type: String as PropType<ControlSize>, default: "md" }, invalid: Boolean, unstyled: Boolean, prefix: String, suffix: String },
  emits: ["update:modelValue", "keydown"],
  setup(props, { attrs, emit }) {
    return () => {
      const input = h("input", mergeProps(attrs, {
        class: props.unstyled ? undefined : cls("ax-input", props.size !== "md" && "ax-input--" + props.size),
        value: props.modelValue, "aria-invalid": props.invalid || undefined,
        onInput: (event: Event) => emit("update:modelValue", (event.target as HTMLInputElement).value),
        onKeydown: (event: KeyboardEvent) => emit("keydown", event),
      }));
      if (!props.prefix && !props.suffix) return input;
      return h("div", { class: "ax-input-group" }, [
        props.prefix ? h("span", { class: "ax-input-group__prefix" }, props.prefix) : null,
        input,
        props.suffix ? h("span", { class: "ax-input-group__suffix" }, props.suffix) : null,
      ]);
    };
  },
});

export const AxiomTextarea = defineComponent({
  name: "AxiomTextarea",
  inheritAttrs: false,
  props: { modelValue: { type: String, default: "" }, invalid: Boolean, unstyled: Boolean },
  emits: ["update:modelValue"],
  setup(props, { attrs, emit }) {
    return () => h("textarea", mergeProps(attrs, {
      class: props.unstyled ? undefined : "ax-textarea", value: props.modelValue, "aria-invalid": props.invalid || undefined,
      onInput: (event: Event) => emit("update:modelValue", (event.target as HTMLTextAreaElement).value),
    }));
  },
});

export const AxiomSelect = defineComponent({
  name: "AxiomSelect",
  inheritAttrs: false,
  props: { modelValue: { type: [String, Number], default: "" }, invalid: Boolean, unstyled: Boolean },
  emits: ["update:modelValue"],
  setup(props, { attrs, slots, emit }) {
    return () => h("select", mergeProps(attrs, {
      class: props.unstyled ? undefined : "ax-select", value: props.modelValue, "aria-invalid": props.invalid || undefined,
      onChange: (event: Event) => emit("update:modelValue", (event.target as HTMLSelectElement).value),
    }), slots.default?.());
  },
});

export const AxiomSwitch = defineComponent({
  name: "AxiomSwitch",
  inheritAttrs: false,
  props: { modelValue: Boolean, label: String, disabled: Boolean, unstyled: Boolean, trackClass: String },
  emits: ["update:modelValue"],
  setup(props, { attrs, slots, emit }) {
    return () => h("label", mergeProps(attrs, { class: props.unstyled ? attrs.class : cls("ax-switch", attrs.class as string | undefined) }), [
      h("input", {
        type: "checkbox", role: "switch", disabled: props.disabled, checked: props.modelValue,
        onChange: (event: Event) => emit("update:modelValue", (event.target as HTMLInputElement).checked),
      }),
      h("span", { class: props.unstyled ? props.trackClass : cls("ax-switch__track", props.trackClass), "aria-hidden": "true" }),
      h("span", props.label ?? slots.default?.()),
    ]);
  },
});

export const AxiomNav = defineComponent({
  name: "AxiomNav",
  props: { items: { type: Array as PropType<Array<{ id: string; label: string; icon?: AxiomIconName; active?: boolean }>>, default: () => [] }, label: { type: String, default: "主导航" } },
  emits: ["select"],
  setup(props, { emit }) {
    return () => h("nav", { class: "ax-nav", "aria-label": props.label }, props.items.map((item) => h("button", {
      key: item.id, type: "button", class: "ax-nav-item", "aria-current": item.active ? "page" : undefined,
      onClick: () => emit("select", item.id),
    }, [item.icon ? h(AxiomIcon, { name: item.icon }) : null, item.label])));
  },
});

export const AxiomSpinner = defineComponent({
  name: "AxiomSpinner",
  props: { as: { type: String as PropType<"span" | "div">, default: "span" }, label: { type: String, default: "正在加载" }, unstyled: Boolean },
  setup(props, { slots, attrs }) {
    return () => h(props.as === "div" ? "div" : "span", mergeProps(attrs, {
      role: "status", class: props.unstyled ? undefined : slots.default ? "ax-spinner-content" : "ax-spinner", "aria-label": props.label,
    }), slots.default?.());
  },
});

export const AxiomSkeleton = defineComponent({
  name: "AxiomSkeleton",
  inheritAttrs: false,
  props: { width: String, height: String, unstyled: Boolean },
  setup(props, { attrs }) {
    return () => h("span", mergeProps(attrs, {
      class: props.unstyled ? undefined : "ax-skeleton", "aria-hidden": "true",
      style: props.unstyled ? { width: props.width, height: props.height } : { display: "block", width: props.width ?? "100%", height: props.height ?? "1rem" },
    }));
  },
});

export const AxiomProgress = defineComponent({
  name: "AxiomProgress",
  inheritAttrs: false,
  props: { value: { type: Number, default: undefined }, label: { type: String, default: "进度" }, unstyled: Boolean, barClassName: String },
  setup(props, { attrs }) {
    return () => {
      const indeterminate = props.value === undefined;
      const bounded = Math.max(0, Math.min(100, props.value ?? 0));
      return h("div", mergeProps(attrs, {
        class: props.unstyled ? undefined : cls("ax-progress", indeterminate && "ax-progress--indeterminate"),
        role: "progressbar", "aria-label": props.label, "aria-valuenow": indeterminate ? undefined : bounded,
        "aria-valuemin": indeterminate ? undefined : 0, "aria-valuemax": indeterminate ? undefined : 100,
      }), [h("div", { class: props.unstyled ? props.barClassName : "ax-progress__bar", style: { width: indeterminate ? undefined : bounded + "%" } })]);
    };
  },
});

export const AxiomEmptyState = defineComponent({
  name: "AxiomEmptyState",
  props: {
    as: { type: String as PropType<"section" | "div">, default: "div" }, title: { type: String, required: true }, description: String,
    icon: { type: String as PropType<AxiomIconName>, default: "layers" }, headingLevel: Number as PropType<1 | 2 | 3 | 4 | 5 | 6>,
  },
  setup(props, { slots }) {
    return () => h(props.as === "section" ? "section" : "div", { class: "ax-empty" }, [
      slots.icon?.() ?? h(AxiomIcon, { name: props.icon, size: 24 }),
      h(props.headingLevel ? "h" + props.headingLevel : "div", { class: "ax-empty__title" }, props.title),
      props.description ? h("p", props.description) : null,
      ...(slots.default?.() ?? []),
    ]);
  },
});

export const AxiomDialog = defineComponent({
  name: "AxiomDialog",
  inheritAttrs: false,
  props: { open: Boolean, title: { type: String, required: true }, unstyled: Boolean, rootClass: String, headerClass: String, bodyClass: String, footerClass: String },
  emits: ["close"],
  setup(props, { slots, emit, attrs }) {
    const dialog = ref<HTMLDialogElement | null>(null);
    let previous: HTMLElement | null = null;
    const restore = () => { if (dialog.value?.open) dialog.value.close(); previous?.focus(); previous = null; };
    watch(() => props.open, async (open) => {
      if (!open) { restore(); return; }
      await nextTick();
      const node = dialog.value; if (!node) return;
      previous = typeof document !== "undefined" && document.activeElement instanceof HTMLElement ? document.activeElement : null;
      if (!node.open) { if (typeof node.showModal === "function") node.showModal(); else node.setAttribute("open", ""); }
    }, { immediate: true, flush: "post" });
    onBeforeUnmount(restore);
    return () => props.open ? h("dialog", mergeProps(attrs, {
      ref: dialog, class: props.unstyled ? [props.rootClass] : cls("ax-dialog", props.rootClass), "aria-label": props.title, style: props.unstyled ? undefined : { padding: 0 },
      onCancel: (event: Event) => { event.preventDefault(); emit("close"); },
    }), [
      h("div", { class: props.unstyled ? props.headerClass : cls("ax-dialog__header", props.headerClass) }, [h("h2", { class: props.unstyled ? undefined : "ax-typography--section-title" }, props.title), h(AxiomIconButton, { unstyled: props.unstyled, icon: "x", label: "关闭", size: "sm", onClick: () => emit("close") })]),
      h("div", { class: props.unstyled ? props.bodyClass : cls("ax-dialog__body", props.bodyClass) }, slots.default?.()),
      slots.footer ? h("div", { class: props.unstyled ? props.footerClass : cls("ax-dialog__footer", props.footerClass) }, slots.footer()) : null,
    ]) : null;
  },
});

export interface VNodeChild { readonly children?: VNode }
