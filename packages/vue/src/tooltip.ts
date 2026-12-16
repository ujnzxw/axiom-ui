/**
 * @file tooltip.ts
 * @author zhaoxiaowei
 * @date 2026/12/16
 * @responsibility 在悬浮或聚焦时显示说明，并把描述关联到触发控件的 Vue 提示组件。
 */
import { cloneVNode, defineComponent, Fragment, h, mergeProps, ref, Text, useId, type VNode } from "vue";

export const AxiomTooltip = defineComponent({
  name: "AxiomTooltip",
  inheritAttrs: false,
  props: { label: { type: String, required: true }, unstyled: Boolean, panelClass: String },
  setup(props, { attrs, slots }) {
    const id = `ax-tooltip-${useId()}`;
    const open = ref(false);
    const close = () => { open.value = false; };
    return () => {
      const children = slots.default?.() ?? [];
      const first = children[0];
      const canClone = children.length === 1 && first && first.type !== Fragment && first.type !== Text && typeof first.type !== "symbol";
      const describedBy = canClone && first.props ? (first.props["aria-describedby"] as string | undefined) : undefined;
      const trigger: VNode | VNode[] = canClone
        ? cloneVNode(first as VNode, { "aria-describedby": [describedBy, id].filter(Boolean).join(" ") })
        : h("span", { tabindex: 0, "aria-describedby": id }, children);
      return h("span", mergeProps(attrs, {
        class: props.unstyled ? attrs.class : ["ax-tooltip-anchor", attrs.class],
        onMouseenter: () => { open.value = true; },
        onMouseleave: close,
        onFocusin: () => { open.value = true; },
        onFocusout: close,
        onKeydown: (event: KeyboardEvent) => { if (event.key === "Escape") close(); },
      }), [trigger, h("span", { id, role: "tooltip", class: props.unstyled ? props.panelClass : ["ax-tooltip", props.panelClass], "data-open": open.value || undefined }, props.label)]);
    };
  },
});
