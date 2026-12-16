/**
 * @file advanced-overlays.ts
 * @author zhaoxiaowei
 * @date 2026/12/16
 * @responsibility 为 Vue 提供与 React 对等的浮层、悬停说明、上下文菜单和命令面板。
 */
import { cloneVNode, computed, defineComponent, h, isVNode, nextTick, onBeforeUnmount, ref, useId, watch, type PropType } from "vue";
import type { AxiomIconName } from "@ujnzxw/axiom-icons";
import { AxiomDialog, AxiomIcon } from "./primitives.js";

type Placement = "top" | "bottom" | "left" | "right";
const cls = (...values: Array<string | false | undefined>) => values.filter(Boolean).join(" ");
const focusInside = (anchor: HTMLElement | null) => anchor?.querySelector<HTMLElement>("button:not([disabled]), a[href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex='-1'])")?.focus();

export const AxiomPopover = defineComponent({
  name: "AxiomPopover",
  props: {
    open: { type: null as unknown as PropType<boolean | undefined>, default: undefined },
    defaultOpen: { type: Boolean, default: false },
    triggerMode: { type: String as PropType<"click" | "hover">, default: "click" },
    placement: { type: String as PropType<Placement>, default: "bottom" },
    label: { type: String, default: "浮层内容" },
  },
  emits: ["update:open", "openChange"],
  setup(props, { slots, emit, attrs }) {
    const generated = useId(); const panelId = "ax-popover-" + generated; const anchor = ref<HTMLElement | null>(null); const inner = ref(props.defaultOpen);
    const visible = computed(() => props.open === undefined ? inner.value : props.open);
    const update = (next: boolean, restore = false) => { if (next === visible.value) return; if (props.open === undefined) inner.value = next; emit("update:open", next); emit("openChange", next); if (!next && restore) focusInside(anchor.value); };
    const outside = (event: Event) => { if (event.target && !anchor.value?.contains(event.target as Node)) update(false); };
    const escape = (event: KeyboardEvent) => { if (event.key === "Escape") { event.preventDefault(); update(false, true); } };
    const detach = () => { document.removeEventListener("mousedown", outside); document.removeEventListener("keydown", escape); };
    watch(visible, (open) => { detach(); if (open) { document.addEventListener("mousedown", outside); document.addEventListener("keydown", escape); } }, { immediate: true });
    onBeforeUnmount(detach);
    return () => {
      const triggerNodes = slots.trigger?.() ?? [];
      const first = triggerNodes[0];
      const trigger = first && isVNode(first) ? cloneVNode(first, { "aria-haspopup": "dialog", "aria-expanded": visible.value, "aria-controls": visible.value ? panelId : undefined }) : triggerNodes;
      return h("span", { ...attrs, ref: anchor, class: cls("ax-popover-anchor", attrs.class as string | undefined), onMouseenter: props.triggerMode === "hover" ? () => update(true) : undefined, onMouseleave: props.triggerMode === "hover" ? () => update(false) : undefined, onFocus: props.triggerMode === "hover" ? () => update(true) : undefined }, [
        h("span", { class: "ax-popover__trigger", onClick: () => { if (props.triggerMode === "click") update(!visible.value); } }, trigger),
        visible.value ? h("div", { id: panelId, role: "dialog", "aria-label": props.label, class: "ax-popover ax-popover__panel", "data-placement": props.placement }, slots.default?.()) : null,
      ]);
    };
  },
});

export const AxiomHoverCard = defineComponent({
  name: "AxiomHoverCard",
  props: {
    open: { type: null as unknown as PropType<boolean | undefined>, default: undefined },
    defaultOpen: { type: Boolean, default: false },
    showDelay: { type: Number, default: 220 },
    closeDelay: { type: Number, default: 120 },
    label: { type: String, default: "悬浮详情" },
  },
  emits: ["update:open", "openChange"],
  setup(props, { slots, emit, attrs }) {
    const generated = useId(); const panelId = "ax-hover-card-" + generated; const anchor = ref<HTMLElement | null>(null); const inner = ref(props.defaultOpen); const timer = ref<ReturnType<typeof setTimeout> | null>(null);
    const visible = computed(() => props.open === undefined ? inner.value : props.open);
    const update = (next: boolean, restore = false) => { if (next === visible.value) return; if (props.open === undefined) inner.value = next; emit("update:open", next); emit("openChange", next); if (!next && restore) focusInside(anchor.value); };
    const clear = () => { if (timer.value !== null) { clearTimeout(timer.value); timer.value = null; } };
    const later = (next: boolean, delay: number) => { clear(); timer.value = setTimeout(() => { timer.value = null; update(next); }, Math.max(0, delay)); };
    const escape = (event: KeyboardEvent) => { if (event.key === "Escape") { event.preventDefault(); clear(); update(false, true); } };
    watch(visible, (open) => { document.removeEventListener("keydown", escape); if (open) document.addEventListener("keydown", escape); }, { immediate: true });
    onBeforeUnmount(() => { clear(); document.removeEventListener("keydown", escape); });
    return () => {
      const nodes = slots.trigger?.() ?? []; const first = nodes[0];
      const trigger = first && isVNode(first) ? cloneVNode(first, { "aria-describedby": visible.value ? panelId : undefined }) : nodes;
      return h("span", { ...attrs, ref: anchor, class: cls("ax-hover-card__anchor", attrs.class as string | undefined), onMouseenter: () => later(true, props.showDelay), onMouseleave: () => later(false, props.closeDelay), onFocus: () => { clear(); update(true); }, onBlur: (event: FocusEvent) => { if (!(event.currentTarget as HTMLElement).contains(event.relatedTarget as Node | null)) { clear(); update(false); } } }, [
        trigger,
        visible.value ? h("div", { id: panelId, role: "tooltip", "aria-label": props.label, class: "ax-popover ax-hover-card" }, slots.default?.()) : null,
      ]);
    };
  },
});

export interface VueContextMenuItem { id: string; label: string; icon?: AxiomIconName; disabled?: boolean; danger?: boolean; onSelect?: () => void; }

export const AxiomContextMenu = defineComponent({
  name: "AxiomContextMenu",
  props: {
    items: { type: Array as PropType<readonly VueContextMenuItem[]>, required: true },
    label: { type: String, default: "上下文菜单" },
    disabled: Boolean,
  },
  emits: ["openChange", "select"],
  setup(props, { slots, emit, attrs }) {
    const area = ref<HTMLElement | null>(null); const menu = ref<HTMLElement | null>(null); const previous = ref<HTMLElement | null>(null); const position = ref<{ x: number; y: number } | null>(null);
    const close = (restore = false) => { position.value = null; emit("openChange", false); if (restore) previous.value?.focus(); };
    const openAt = (x: number, y: number) => { const active = document.activeElement; previous.value = active && typeof (active as HTMLElement).focus === "function" ? active as HTMLElement : null; const width = typeof window === "undefined" ? 0 : window.innerWidth; const height = typeof window === "undefined" ? 0 : window.innerHeight; position.value = { x: Math.max(8, Math.min(x, Math.max(8, width - 224))), y: Math.max(8, Math.min(y, Math.max(8, height - 240))) }; emit("openChange", true); };
    const outside = (event: Event) => { if (event.target && !menu.value?.contains(event.target as Node)) close(false); };
    const escape = (event: KeyboardEvent) => { if (event.key === "Escape") { event.preventDefault(); event.stopPropagation(); close(true); } };
    const detach = () => { document.removeEventListener("mousedown", outside); document.removeEventListener("keydown", escape); };
    watch(position, async (value) => { detach(); if (!value) return; await nextTick(); menu.value?.querySelector<HTMLButtonElement>('[role="menuitem"]:not([disabled])')?.focus(); document.addEventListener("mousedown", outside); document.addEventListener("keydown", escape); }, { flush: "post" });
    onBeforeUnmount(detach);
    const move = (root: HTMLElement, current: HTMLButtonElement, key: string) => { const enabled = [...root.querySelectorAll<HTMLButtonElement>('[role="menuitem"]:not([disabled])')]; if (!enabled.length) return; const index = enabled.indexOf(current); const next = key === "Home" ? 0 : key === "End" ? enabled.length - 1 : key === "ArrowDown" ? (index + 1) % enabled.length : (index - 1 + enabled.length) % enabled.length; enabled[next]?.focus(); };
    return () => h("div", { ...attrs, ref: area, class: cls("ax-context-menu__area", attrs.class as string | undefined), onContextmenu: (event: MouseEvent) => { if (props.disabled) return; event.preventDefault(); openAt(event.clientX, event.clientY); }, onKeydown: (event: KeyboardEvent) => { if (props.disabled || !(event.key === "ContextMenu" || (event.shiftKey && event.key === "F10"))) return; event.preventDefault(); const rect = area.value?.getBoundingClientRect(); openAt((rect?.left ?? 0) + 16, (rect?.top ?? 0) + 16); } }, [
      slots.default?.(),
      position.value ? h("div", { ref: menu, role: "menu", "aria-label": props.label, class: "ax-menu ax-context-menu", style: { left: position.value.x + "px", top: position.value.y + "px" }, onKeydown: (event: KeyboardEvent) => { if (!["ArrowDown", "ArrowUp", "Home", "End"].includes(event.key)) return; const target = event.target as HTMLElement | null; const current = target?.getAttribute("role") === "menuitem" ? target as HTMLButtonElement : menu.value?.querySelector<HTMLButtonElement>('[role="menuitem"]:not([disabled])'); if (current) { event.preventDefault(); move(event.currentTarget as HTMLElement, current, event.key); } } }, props.items.map((item) => h("button", { key: item.id, type: "button", role: "menuitem", tabindex: -1, disabled: item.disabled, class: cls("ax-menu__item", item.danger && "ax-menu__item--danger"), onClick: () => { if (item.disabled) return; item.onSelect?.(); emit("select", item.id); close(true); } }, [item.icon ? h(AxiomIcon, { name: item.icon, size: 16 }) : null, h("span", item.label)]))) : null,
    ]);
  },
});

export interface VueCommandItem { id: string; label: string; description?: string; keywords?: readonly string[]; icon?: AxiomIconName; shortcut?: string; group?: string; disabled?: boolean; onSelect?: () => void; }

export const AxiomCommandPalette = defineComponent({
  name: "AxiomCommandPalette",
  props: {
    open: Boolean,
    commands: { type: Array as PropType<readonly VueCommandItem[]>, required: true },
    title: { type: String, default: "命令面板" },
    placeholder: { type: String, default: "输入命令名称或关键词" },
    emptyText: { type: String, default: "没有匹配的命令" },
  },
  emits: ["close", "select"],
  setup(props, { emit }) {
    const generated = useId(); const input = ref<HTMLInputElement | null>(null); const query = ref(""); const active = ref(0);
    const filtered = computed(() => { const needle = query.value.trim().toLowerCase(); return props.commands.filter((item) => !needle || [item.label, item.description ?? "", item.group ?? "", ...(item.keywords ?? [])].join(" ").toLowerCase().includes(needle)); });
    const groups = computed(() => { const map = new Map<string, Array<{ item: VueCommandItem; index: number }>>(); filtered.value.forEach((item, index) => { const name = item.group ?? "命令"; const list = map.get(name) ?? []; list.push({ item, index }); map.set(name, list); }); return [...map.entries()]; });
    const enabled = computed(() => filtered.value.flatMap((item, index) => item.disabled ? [] : [index]));
    watch(() => props.open, async (open) => { if (!open) return; query.value = ""; active.value = 0; await nextTick(); input.value?.focus(); }, { immediate: true });
    watch([filtered, enabled], () => { if (!props.open) return; const current = filtered.value[active.value]; if (!current || current.disabled) active.value = enabled.value[0] ?? -1; });
    const close = () => emit("close");
    const choose = (item: VueCommandItem | undefined) => { if (!item || item.disabled) return; item.onSelect?.(); emit("select", item.id); close(); };
    const move = (key: string) => { const list = enabled.value; if (!list.length) return; const current = list.indexOf(active.value); const next = key === "Home" ? list[0] : key === "End" ? list.at(-1) : key === "ArrowDown" ? list[(current + 1) % list.length] : list[(current - 1 + list.length) % list.length]; if (next !== undefined) active.value = next; };
    return () => h(AxiomDialog, { open: props.open, title: props.title, onClose: close }, { default: () => [
      h("div", { class: "ax-command-palette__search" }, [
        h(AxiomIcon, { name: "search", size: 16 }),
        h("input", { ref: input, class: "ax-command-palette__input", type: "search", role: "combobox", "aria-expanded": "true", "aria-controls": "ax-command-" + generated, "aria-autocomplete": "list", "aria-activedescendant": active.value >= 0 && filtered.value[active.value] ? "ax-command-" + generated + "-" + active.value : undefined, "aria-label": props.placeholder, placeholder: props.placeholder, value: query.value, onInput: (event: Event) => { query.value = (event.target as HTMLInputElement).value; }, onKeydown: (event: KeyboardEvent) => { if (["ArrowDown", "ArrowUp", "Home", "End"].includes(event.key)) { event.preventDefault(); move(event.key); } else if (event.key === "Enter") { event.preventDefault(); choose(filtered.value[active.value]); } else if (event.key === "Escape") { event.preventDefault(); event.stopPropagation(); close(); } } }),
      ]),
      h("div", { id: "ax-command-" + generated, role: "listbox", "aria-label": props.title, class: "ax-command-palette__list" }, filtered.value.length ? groups.value.map(([name, entries]) => h("div", { key: name, role: "group", "aria-label": name, class: "ax-command-palette__group" }, [h("div", { role: "presentation", class: "ax-command-palette__group-label" }, name), ...entries.map(({ item, index }) => h("button", { key: item.id, id: "ax-command-" + generated + "-" + index, type: "button", role: "option", tabindex: -1, disabled: item.disabled, "aria-selected": index === active.value, "data-active": index === active.value || undefined, class: "ax-command-palette__item", onMouseenter: () => { if (!item.disabled) active.value = index; }, onClick: () => choose(item) }, [item.icon ? h(AxiomIcon, { name: item.icon, size: 16 }) : h("span", { class: "ax-command-palette__icon", "aria-hidden": "true" }), h("span", { class: "ax-command-palette__copy" }, [h("strong", item.label), item.description ? h("small", item.description) : null]), item.shortcut ? h("kbd", { class: "ax-kbd" }, item.shortcut) : null]))])) : h("div", { role: "status", class: "ax-command-palette__empty" }, props.emptyText)),
      h("div", { class: "ax-command-palette__hint" }, [h("span", [h("kbd", { class: "ax-kbd" }, "↑"), h("kbd", { class: "ax-kbd" }, "↓"), " 移动"]), h("span", [h("kbd", { class: "ax-kbd" }, "Enter"), " 执行"]), h("span", [h("kbd", { class: "ax-kbd" }, "Esc"), " 关闭"])]),
    ] });
  },
});

