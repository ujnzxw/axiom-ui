/**
 * @file advanced.ts
 * @author zhaoxiaowei
 * @date 2026/12/15
 * @responsibility Complete Vue parity for navigation, data, feedback and AI-native composition primitives.
 */
import { defineComponent, h, mergeProps, type PropType, type VNode } from "vue";
import { AxiomBadge, AxiomIcon, AxiomIconButton } from "./primitives.js";

type Tone = "neutral" | "brand" | "success" | "warning" | "danger" | "info" | "accent";
const cls = (...values: Array<string | false | undefined>) => values.filter(Boolean).join(" ");

export const AxiomButtonGroup = defineComponent({
  name: "AxiomButtonGroup",
  inheritAttrs: false,
  setup(_, { slots, attrs }) {
    return () => h("div", mergeProps(attrs, { role: "group", class: "ax-button-group" }), () => slots.default?.());
  },
});

export const AxiomLink = defineComponent({
  name: "AxiomLink",
  inheritAttrs: false,
  props: { href: { type: String, required: true }, external: Boolean },
  setup(props, { slots, attrs }) {
    return () => h("a", mergeProps(attrs, {
      class: "ax-link", href: props.href, target: props.external ? "_blank" : undefined,
      rel: props.external ? "noreferrer noopener" : undefined,
    }), [...(slots.default?.() ?? []), props.external ? h(AxiomIcon, { name: "external-link", size: 14 }) : null]);
  },
});

export const AxiomAvatar = defineComponent({
  name: "AxiomAvatar",
  inheritAttrs: false,
  props: { src: String, alt: { type: String, default: "" }, fallback: String, size: { type: String as PropType<"sm" | "md" | "lg">, default: "md" } },
  setup(props, { attrs }) {
    return () => h("span", mergeProps(attrs, {
      class: cls("ax-avatar", props.size !== "md" && "ax-avatar--" + props.size),
    }), props.src ? [h("img", { src: props.src, alt: props.alt })] : props.fallback ?? "");
  },
});

export const AxiomTag = defineComponent({
  name: "AxiomTag",
  inheritAttrs: false,
  props: { tone: { type: String as PropType<Tone>, default: "neutral" } },
  setup(props, { slots, attrs }) {
    return () => h(AxiomBadge, mergeProps(attrs, { tone: props.tone, tag: true }), () => slots.default?.());
  },
});

export const AxiomDivider = defineComponent({
  name: "AxiomDivider",
  inheritAttrs: false,
  props: { vertical: Boolean, unstyled: Boolean },
  setup(props, { attrs }) {
    return () => h("hr", mergeProps(attrs, {
      "aria-orientation": props.vertical ? "vertical" : "horizontal",
      class: props.unstyled ? undefined : cls("ax-divider", props.vertical && "ax-divider--vertical"),
    }));
  },
});

export const AxiomTypography = defineComponent({
  name: "AxiomTypography",
  inheritAttrs: false,
  props: { as: { type: String, default: "p" }, variant: { type: String, default: "body" }, unstyled: Boolean },
  setup(props, { slots, attrs }) {
    return () => h(props.as, mergeProps(attrs, {
      class: props.unstyled ? undefined : cls("ax-typography", "ax-typography--" + props.variant),
    }), () => slots.default?.());
  },
});

export const AxiomKbd = defineComponent({
  name: "AxiomKbd",
  inheritAttrs: false,
  props: { unstyled: Boolean },
  setup(props, { slots, attrs }) {
    return () => h("kbd", mergeProps(attrs, { class: props.unstyled ? undefined : "ax-kbd" }), () => slots.default?.());
  },
});

export const AxiomScrollArea = defineComponent({
  name: "AxiomScrollArea",
  inheritAttrs: false,
  setup(_, { slots, attrs }) {
    return () => h("div", mergeProps(attrs, { class: "ax-scroll-area" }), () => slots.default?.());
  },
});

export const AxiomCheckbox = defineComponent({
  name: "AxiomCheckbox",
  inheritAttrs: false,
  props: { modelValue: Boolean, label: String, disabled: Boolean, unstyled: Boolean },
  emits: ["update:modelValue"],
  setup(props, { slots, attrs, emit }) {
    return () => h("label", mergeProps(attrs, { class: props.unstyled ? undefined : "ax-check" }), [
      h("input", {
        type: "checkbox", checked: props.modelValue, disabled: props.disabled,
        onChange: (event: Event) => emit("update:modelValue", (event.target as HTMLInputElement).checked),
      }),
      h("span", props.label ?? slots.default?.()),
    ]);
  },
});

export const AxiomRadio = defineComponent({
  name: "AxiomRadio",
  inheritAttrs: false,
  props: { modelValue: { type: [String, Number], default: "" }, value: { type: [String, Number], required: true }, label: String, name: String, disabled: Boolean, unstyled: Boolean },
  emits: ["update:modelValue"],
  setup(props, { slots, attrs, emit }) {
    return () => h("label", mergeProps(attrs, { class: props.unstyled ? undefined : "ax-check" }), [
      h("input", {
        type: "radio", name: props.name, value: props.value, checked: props.modelValue === props.value, disabled: props.disabled,
        onChange: () => emit("update:modelValue", props.value),
      }),
      h("span", props.label ?? slots.default?.()),
    ]);
  },
});

export const AxiomSlider = defineComponent({
  name: "AxiomSlider",
  inheritAttrs: false,
  props: { modelValue: { type: Number, default: 0 }, min: { type: Number, default: 0 }, max: { type: Number, default: 100 }, step: { type: Number, default: 1 }, label: String, unstyled: Boolean },
  emits: ["update:modelValue"],
  setup(props, { attrs, emit }) {
    return () => h("input", mergeProps(attrs, {
      type: "range", class: props.unstyled ? undefined : "ax-slider", value: props.modelValue, min: props.min, max: props.max, step: props.step,
      "aria-label": props.label, onInput: (event: Event) => emit("update:modelValue", Number((event.target as HTMLInputElement).value)),
    }));
  },
});

export const AxiomField = defineComponent({
  name: "AxiomField",
  props: { label: { type: String, required: true }, hint: String, error: String, htmlFor: String, required: Boolean },
  setup(props, { slots }) {
    return () => h("div", { class: "ax-field" }, [
      h("label", { class: "ax-label", for: props.htmlFor }, [props.label, props.required ? h("span", { "aria-hidden": "true" }, " *") : null]),
      slots.default?.(),
      props.hint ? h("span", { class: "ax-field__hint" }, props.hint) : null,
      props.error ? h("span", { class: "ax-field__error", role: "alert" }, props.error) : null,
    ]);
  },
});

export const AxiomBreadcrumb = defineComponent({
  name: "AxiomBreadcrumb",
  props: { items: { type: Array as PropType<Array<{ label: string; href?: string }>>, default: () => [] }, label: { type: String, default: "面包屑" } },
  setup(props) {
    return () => h("nav", { "aria-label": props.label }, [
      h("ol", { class: "ax-breadcrumb", style: { display: "flex", listStyle: "none", padding: 0, margin: 0 } }, props.items.map((item, index) => h("li", { key: item.href ?? item.label + index }, item.href
        ? h("a", { href: item.href }, item.label)
        : h("span", { "aria-current": index === props.items.length - 1 ? "page" : undefined }, item.label)))),
    ]);
  },
});

export const AxiomSegmentedControl = defineComponent({
  name: "AxiomSegmentedControl",
  props: { options: { type: Array as PropType<Array<{ value: string; label: string }>>, required: true }, modelValue: { type: String, required: true }, label: { type: String, default: "视图" } },
  emits: ["update:modelValue"],
  setup(props, { emit }) {
    return () => h("div", { class: "ax-segmented", role: "group", "aria-label": props.label }, props.options.map((option) => h("button", {
      key: option.value, type: "button", "aria-pressed": props.modelValue === option.value, onClick: () => emit("update:modelValue", option.value),
    }, option.label)));
  },
});

export const AxiomPagination = defineComponent({
  name: "AxiomPagination",
  props: { page: { type: Number, required: true }, pageCount: { type: Number, required: true }, label: { type: String, default: "分页" } },
  emits: ["change"],
  setup(props, { emit }) {
    const go = (page: number) => {
      const next = Math.max(1, Math.min(props.pageCount, page));
      if (next !== props.page) emit("change", next);
    };
    return () => h("nav", { class: "ax-pagination", "aria-label": props.label }, [
      h(AxiomIconButton, { icon: "chevron-left", label: "上一页", size: "sm", variant: "ghost", disabled: props.page <= 1, onClick: () => go(props.page - 1) }),
      h("span", { class: "ax-numeric", "aria-live": "polite" }, props.page + " / " + props.pageCount),
      h(AxiomIconButton, { icon: "chevron-right", label: "下一页", size: "sm", variant: "ghost", disabled: props.page >= props.pageCount, onClick: () => go(props.page + 1) }),
    ]);
  },
});

export const AxiomSplitPane = defineComponent({
  name: "AxiomSplitPane",
  props: { startWidth: { type: String, default: "minmax(12rem, 32%)" } },
  setup(props, { slots }) {
    return () => h("div", { class: "ax-split-pane", style: { "--ax-split-start": props.startWidth } }, [
      h("div", slots.start?.()),
      h("div", { class: "ax-split-pane__resize", "aria-hidden": "true" }),
      h("main", slots.default?.()),
    ]);
  },
});

export const AxiomAccordion = defineComponent({
  name: "AxiomAccordion",
  props: { items: { type: Array as PropType<Array<{ id: string; title: string; content: string; open?: boolean }>>, required: true } },
  setup(props) {
    return () => h("div", { class: "ax-accordion" }, props.items.map((item) => h("details", { key: item.id, open: item.open }, [
      h("summary", item.title), h("div", { class: "ax-accordion__content" }, item.content),
    ])));
  },
});

export const AxiomBanner = defineComponent({
  name: "AxiomBanner",
  inheritAttrs: false,
  props: { tone: { type: String as PropType<Tone>, default: "neutral" } },
  setup(props, { slots, attrs }) {
    return () => h("div", mergeProps(attrs, { role: "status", class: cls("ax-banner", "ax-banner--" + props.tone) }), () => slots.default?.());
  },
});

export const AxiomList = defineComponent({
  name: "AxiomList",
  inheritAttrs: false,
  setup(_, { slots, attrs }) {
    return () => h("ul", mergeProps(attrs, { class: "ax-list" }), () => slots.default?.());
  },
});

export const AxiomDescriptionList = defineComponent({
  name: "AxiomDescriptionList",
  props: { items: { type: Array as PropType<Array<{ label: string; value: string }>>, required: true } },
  setup(props) {
    return () => h("dl", { class: "ax-description-list" }, props.items.flatMap((item, index) => [h("dt", { key: "dt" + index }, item.label), h("dd", { key: "dd" + index }, item.value)]));
  },
});

export const AxiomTimeline = defineComponent({
  name: "AxiomTimeline",
  props: { items: { type: Array as PropType<Array<{ id: string; title: string; detail?: string; time?: string; tone?: Tone | "active" }>>, required: true } },
  setup(props) {
    return () => h("ol", { class: "ax-timeline" }, props.items.map((item) => h("li", {
      key: item.id, class: cls("ax-timeline__item", item.tone && "ax-timeline__item--" + item.tone),
    }, h("div", [
      h("div", item.title), item.detail ? h("div", { class: "ax-text-muted" }, item.detail) : null,
      item.time ? h("time", { class: "ax-typography--metadata" }, item.time) : null,
    ]))));
  },
});

interface TreeNode { id: string; label: string; expanded?: boolean; children?: TreeNode[] }

function renderTree(items: TreeNode[]): VNode[] {
  return items.map((item) => h("li", { key: item.id }, item.children?.length
    ? h("details", { open: item.expanded }, [
      h("summary", { class: "ax-tree__item" }, [h(AxiomIcon, { name: "chevron-right", size: 14 }), item.label]),
      h("div", { style: { paddingInlineStart: "var(--ax-space-6)" } }, renderTree(item.children)),
    ])
    : h("div", { class: "ax-tree__item" }, [h("span", { style: { width: "14px" } }), item.label])));
}

export const AxiomTree = defineComponent({
  name: "AxiomTree",
  props: { items: { type: Array as PropType<TreeNode[]>, required: true } },
  setup(props) {
    return () => h("ul", { class: "ax-tree", style: { listStyle: "none", padding: 0, margin: 0 } }, renderTree(props.items));
  },
});

export const AxiomSuggestion = defineComponent({
  name: "AxiomSuggestion",
  emits: ["click"],
  setup(_, { slots, emit }) {
    return () => h("button", { type: "button", class: "ax-suggestion", onClick: (event: MouseEvent) => emit("click", event) }, slots.default?.());
  },
});

export const AxiomExecutionTimeline = defineComponent({
  name: "AxiomExecutionTimeline",
  props: { steps: { type: Array as PropType<Array<{ id: string; label: string; detail?: string; state: string; time?: string }>>, required: true } },
  setup(props) {
    return () => h("ol", { class: "ax-execution-timeline", "aria-label": "执行过程" }, props.steps.map((step) => h("li", {
      key: step.id, class: "ax-execution-step", "data-state": step.state,
    }, [
      h("span", { class: "ax-execution-step__marker", "aria-hidden": "true" }),
      h("div", [h("div", { class: "ax-execution-step__label" }, step.label), step.detail ? h("div", { class: "ax-execution-step__detail" }, step.detail) : null]),
      step.time ? h("time", { class: "ax-typography--metadata" }, step.time) : null,
    ])));
  },
});

export const AxiomTaskPlan = defineComponent({
  name: "AxiomTaskPlan",
  props: { items: { type: Array as PropType<Array<{ id: string; label: string; state: "pending" | "running" | "complete" | "failed" }>>, required: true } },
  setup(props) {
    const icon = (state: string) => state === "complete" ? "circle-check" : state === "failed" ? "alert-circle" : state === "running" ? "loader" : "clock";
    return () => h("section", { class: "ax-task-plan", "aria-label": "任务计划" }, [
      h("h3", { class: "ax-typography--label" }, "任务计划"),
      ...props.items.map((item) => h("div", { key: item.id, class: "ax-task-plan__item", "data-state": item.state }, [
        h(AxiomIcon, { name: icon(item.state), size: 16 }), h("span", item.label),
      ])),
    ]);
  },
});

export const AxiomTaskProgress = defineComponent({
  name: "AxiomTaskProgress",
  props: { label: { type: String, required: true }, value: Number, detail: String },
  setup(props) {
    return () => {
      const indeterminate = props.value === undefined;
      const bounded = Math.max(0, Math.min(100, props.value ?? 0));
      return h("div", { class: "ax-task-progress" }, [
        h("div", { class: "ax-cluster ax-cluster--between" }, [
          h("strong", { class: "ax-typography--label" }, props.label),
          h("span", { class: "ax-text-muted ax-numeric" }, indeterminate ? "进行中" : bounded + "%"),
        ]),
        h("div", {
          class: cls("ax-progress", indeterminate && "ax-progress--indeterminate"), role: "progressbar", "aria-label": props.label,
          "aria-valuenow": indeterminate ? undefined : bounded, "aria-valuemin": indeterminate ? undefined : 0, "aria-valuemax": indeterminate ? undefined : 100,
        }, [h("div", { class: "ax-progress__bar", style: { width: indeterminate ? undefined : bounded + "%" } })]),
        props.detail ? h("span", { class: "ax-text-muted" }, props.detail) : null,
      ]);
    };
  },
});

export const AxiomCitation = defineComponent({
  name: "AxiomCitation",
  props: { index: { type: [Number, String], required: true }, href: String, title: String },
  setup(props) {
    const label = () => "引用 " + props.index + (props.title ? "：" + props.title : "");
    return () => props.href
      ? h("a", { class: "ax-citation", href: props.href, title: props.title, "aria-label": label() }, props.index)
      : h("span", { class: "ax-citation", "aria-label": label() }, props.index);
  },
});

export const AxiomSourceList = defineComponent({
  name: "AxiomSourceList",
  props: { items: { type: Array as PropType<Array<{ id: string; title: string; href?: string; meta?: string }>>, required: true } },
  setup(props) {
    return () => h("ol", { class: "ax-source-list" }, props.items.map((item) => h("li", { key: item.id, class: "ax-source-list__item" }, [
      h(AxiomIcon, { name: "book-open", size: 16 }),
      h("span", [item.href ? h("a", { href: item.href }, item.title) : item.title, item.meta ? h("span", { class: "ax-text-muted" }, " · " + item.meta) : null]),
    ])));
  },
});

export * from "./tabs.js";
export { AxiomFileUpload } from "./file-upload.js";
export { AxiomCodeBlock } from "./code-block.js";
export { AxiomDrawer, AxiomToast, AxiomMenu } from "./overlays.js";
export { AxiomTooltip } from "./tooltip.js";
export { AxiomCombobox } from "./combobox.js";
