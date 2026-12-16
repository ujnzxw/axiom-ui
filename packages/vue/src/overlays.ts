/**
 * @file overlays.ts
 * @author zhaoxiaowei
 * @date 2026/12/16
 * @responsibility 维护 Vue 侧抽屉、通知和菜单的焦点、关闭及键盘契约。
 */
import { defineComponent, h, nextTick, onBeforeUnmount, ref, useId, watch, type PropType } from "vue";
import { AxiomButton, AxiomIcon, AxiomIconButton } from "./primitives.js";
import type { AxiomIconName } from "@ujnzxw/axiom-icons";

type Tone = "neutral" | "brand" | "success" | "warning" | "danger" | "info" | "accent";
const cls = (...values: Array<string | false | undefined>) => values.filter(Boolean).join(" ");

/** 模态抽屉：背景遮罩、Escape 关闭、Tab 循环和关闭后的焦点恢复。 */
export const AxiomDrawer = defineComponent({
  name: "AxiomDrawer",
  props: {
    open: Boolean,
    title: { type: String, required: true },
    side: { type: String as PropType<"left" | "right">, default: "right" },
  },
  emits: ["close"],
  setup(props, { slots, emit }) {
    const panel = ref<HTMLElement | null>(null);
    const titleId = "ax-drawer-" + useId();
    let previous: HTMLElement | null = null;
    let detach: (() => void) | null = null;
    const release = () => {
      detach?.(); detach = null; previous?.focus(); previous = null;
    };
    const onKey = (event: KeyboardEvent) => {
      const node = panel.value; if (!node) return;
      if (event.key === "Escape") { event.preventDefault(); emit("close"); return; }
      if (event.key !== "Tab") return;
      const items = [...node.querySelectorAll<HTMLElement>("button:not([disabled]), a[href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex='-1'])")];
      const first = items[0]; const last = items.at(-1);
      if (!first || !last) { event.preventDefault(); node.focus(); return; }
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
    };
    watch(() => props.open, async (open) => {
      if (!open) { release(); return; }
      await nextTick();
      const node = panel.value; if (!node || typeof document === "undefined") return;
      previous = document.activeElement instanceof HTMLElement ? document.activeElement : null;
      node.focus();
      document.addEventListener("keydown", onKey);
      detach = () => document.removeEventListener("keydown", onKey);
    }, { immediate: true, flush: "post" });
    onBeforeUnmount(release);
    return () => props.open ? [
      h("div", { class: "ax-overlay", "aria-hidden": "true", onClick: () => emit("close") }),
      h("aside", {
        ref: panel, tabindex: -1, role: "dialog", "aria-modal": "true", "aria-labelledby": titleId,
        class: cls("ax-drawer", props.side === "left" && "ax-drawer--left"),
      }, [
        h("div", { class: "ax-drawer__header" }, [
          h("h2", { id: titleId, class: "ax-typography--section-title" }, props.title),
          h(AxiomIconButton, { icon: "x", label: "关闭", size: "sm", onClick: () => emit("close") }),
        ]),
        h("div", { class: "ax-drawer__body" }, slots.default?.()),
        slots.footer ? h("div", { class: "ax-drawer__footer" }, slots.footer()) : null,
      ]),
    ] : null;
  },
});

/** 短暂通知只显示调用方提供的标题与说明，动作按钮由事件订阅方处理。 */
export const AxiomToast = defineComponent({
  name: "AxiomToast",
  props: {
    title: { type: String, required: true }, description: String,
    tone: { type: String as PropType<Tone>, default: "info" }, actionLabel: String,
  },
  emits: ["dismiss", "action"],
  setup(props, { emit }) {
    return () => h("div", { class: "ax-toast", role: "status" }, [
      h(AxiomIcon, { name: props.tone === "danger" ? "alert-triangle" : props.tone === "success" ? "circle-check" : "info" }),
      h("div", { class: "ax-grow" }, [h("strong", props.title), props.description ? h("div", { class: "ax-text-muted" }, props.description) : null]),
      props.actionLabel ? h(AxiomButton, { size: "xs", variant: "ghost", onClick: () => emit("action") }, () => props.actionLabel) : null,
      h(AxiomIconButton, { icon: "x", label: "关闭通知", size: "xs", onClick: () => emit("dismiss") }),
    ]);
  },
});

/** 菜单仅在传入项目内移动焦点；Escape 通知宿主关闭，不假设焦点陷阱。 */
export const AxiomMenu = defineComponent({
  name: "AxiomMenu",
  props: {
    items: { type: Array as PropType<Array<{ id: string; label: string; icon?: AxiomIconName; danger?: boolean; disabled?: boolean }>>, required: true },
    label: { type: String, default: "操作菜单" },
    unstyled: Boolean,
  },
  emits: ["select", "close"],
  setup(props, { emit }) {
    const onKeydown = (event: KeyboardEvent) => {
      const target = event.target instanceof HTMLElement ? event.target.closest<HTMLButtonElement>("[role='menuitem']") : null;
      if (!target) return;
      if (event.key === "Escape") { event.preventDefault(); emit("close"); return; }
      const buttons = [...(event.currentTarget as HTMLElement).querySelectorAll<HTMLButtonElement>("[role='menuitem']:not([disabled])")];
      if (!buttons.length) return;
      const index = buttons.indexOf(target);
      const next = event.key === "ArrowDown" ? (index + 1) % buttons.length
        : event.key === "ArrowUp" ? (index - 1 + buttons.length) % buttons.length
          : event.key === "Home" ? 0 : event.key === "End" ? buttons.length - 1 : -1;
      if (next >= 0) { event.preventDefault(); buttons[next]?.focus(); }
    };
    return () => h("div", { class: props.unstyled ? undefined : "ax-menu", role: "menu", "aria-label": props.label, onKeydown }, props.items.map((item) => h("button", {
      key: item.id, type: "button", role: "menuitem", disabled: item.disabled,
      class: props.unstyled ? undefined : cls("ax-menu__item", item.danger && "ax-menu__item--danger"), onClick: () => emit("select", item.id),
    }, [item.icon ? h(AxiomIcon, { name: item.icon, size: 16 }) : null, item.label])));
  },
});
