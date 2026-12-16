/**
 * @file vue-workspace.ts
 * @author zhaoxiaowei
 * @date 2026/12/16
 * @responsibility Provide Vue workspace layout primitives with pointer, keyboard and serialization contracts.
 */
import { defineComponent, getCurrentInstance, h, ref, useId, type PropType, type VNode } from "vue";
import { AxiomIcon } from "@ujnzxw/axiom-vue";
import { moveFocusIndex, normalizeWorkspaceState, reorderPanels, resizePanelPair, type PanelOrientation, type WorkspacePanel, type WorkspaceState, type WorkspaceTab } from "./core.js";

const sizeOf = (node: HTMLElement, orientation: PanelOrientation) => orientation === "horizontal" ? node.getBoundingClientRect().width : node.getBoundingClientRect().height;
const focusSoon = (node: HTMLElement | null | undefined) => {
  if (!node) return;
  const focus = () => node.focus();
  if (typeof requestAnimationFrame === "function") requestAnimationFrame(focus);
  else queueMicrotask(focus);
};

export const AxiomResizablePanel = defineComponent({
  name: "AxiomResizablePanel", props: { defaultSize: { type: Number, default: 280 }, minSize: { type: Number, default: 120 }, maxSize: { type: Number, default: 720 }, orientation: { type: String as PropType<PanelOrientation>, default: "horizontal" }, resizable: { type: Boolean, default: true }, label: { type: String, default: "调整面板大小" } }, emits: ["resize"],
  setup(props, { slots, emit }) {
    const size = ref(Math.min(props.maxSize, Math.max(props.minSize, props.defaultSize))); const start = ref<{ position: number; size: number } | null>(null);
    const set = (next: number) => { size.value = Math.min(props.maxSize, Math.max(props.minSize, next)); emit("resize", size.value); };
    const pointer = (event: PointerEvent) => props.orientation === "horizontal" ? event.clientX : event.clientY;
    return () => h("div", { class: ["ax-workspace-resizable", props.orientation === "vertical" && "ax-workspace-resizable--vertical"], style: { flex: "0 0 " + size.value + "px" } }, [h("div", { class: "ax-workspace-resizable__content" }, slots.default?.()), props.resizable ? h("button", { type: "button", class: "ax-workspace-resizable__handle", role: "separator", "aria-label": props.label, "aria-orientation": props.orientation, "aria-valuemin": props.minSize, "aria-valuemax": props.maxSize, "aria-valuenow": Math.round(size.value), onPointerdown: (event: PointerEvent) => { start.value = { position: pointer(event), size: size.value }; if (event.currentTarget instanceof HTMLElement) event.currentTarget.setPointerCapture?.(event.pointerId); }, onPointermove: (event: PointerEvent) => { if (!start.value) return; set(start.value.size + pointer(event) - start.value.position); }, onPointerup: () => { start.value = null; }, onPointercancel: () => { start.value = null; }, onKeydown: (event: KeyboardEvent) => { const back = props.orientation === "horizontal" ? "ArrowLeft" : "ArrowUp"; const forward = props.orientation === "horizontal" ? "ArrowRight" : "ArrowDown"; if (event.key === back) { event.preventDefault(); set(size.value - (event.shiftKey ? 48 : 16)); } else if (event.key === forward) { event.preventDefault(); set(size.value + (event.shiftKey ? 48 : 16)); } else if (event.key === "Home") { event.preventDefault(); set(props.minSize); } else if (event.key === "End") { event.preventDefault(); set(props.maxSize); } } }) : null]);
  },
});

export const AxiomSplitView = defineComponent({
  name: "AxiomSplitView", props: { orientation: { type: String as PropType<PanelOrientation>, default: "horizontal" }, firstSize: { type: Number, default: 50 }, minSize: { type: Number, default: 24 }, secondMinSize: { type: Number, default: 24 }, label: { type: String, default: "调整分栏" } }, emits: ["resize"],
  setup(props, { slots, emit }) {
    const ratio = ref(Math.min(100 - props.secondMinSize, Math.max(props.minSize, props.firstSize))); const container = ref<HTMLElement>(); const drag = ref<{ position: number; ratio: number } | null>(null);
    const set = (next: number) => { ratio.value = Math.min(100 - props.secondMinSize, Math.max(props.minSize, next)); emit("resize", ratio.value, 100 - ratio.value); };
    const position = (event: PointerEvent) => props.orientation === "horizontal" ? event.clientX : event.clientY;
    return () => { const panes = (slots.default?.() ?? []).filter((node) => typeof node.type !== "symbol"); return h("div", { ref: container, class: ["ax-split-view", props.orientation === "vertical" && "ax-split-view--vertical"] }, [h("div", { class: "ax-split-view__pane", style: { flexBasis: ratio.value + "%" } }, panes[0]), h("button", { type: "button", class: "ax-split-view__handle", role: "separator", "aria-label": props.label, "aria-orientation": props.orientation, "aria-valuemin": props.minSize, "aria-valuemax": 100 - props.secondMinSize, "aria-valuenow": Math.round(ratio.value), onPointerdown: (event: PointerEvent) => { drag.value = { position: position(event), ratio: ratio.value }; if (event.currentTarget instanceof HTMLElement) event.currentTarget.setPointerCapture?.(event.pointerId); }, onPointermove: (event: PointerEvent) => { if (!drag.value || !container.value) return; const extent = sizeOf(container.value, props.orientation); if (extent > 0) set(drag.value.ratio + ((position(event) - drag.value.position) / extent) * 100); }, onPointerup: () => { drag.value = null; }, onPointercancel: () => { drag.value = null; }, onKeydown: (event: KeyboardEvent) => { const step = event.shiftKey ? 10 : 2; const back = props.orientation === "horizontal" ? "ArrowLeft" : "ArrowUp"; const forward = props.orientation === "horizontal" ? "ArrowRight" : "ArrowDown"; if (event.key === back) { event.preventDefault(); set(ratio.value - step); } else if (event.key === forward) { event.preventDefault(); set(ratio.value + step); } else if (event.key === "Home") { event.preventDefault(); set(props.minSize); } else if (event.key === "End") { event.preventDefault(); set(100 - props.secondMinSize); } } }, [h("span")]), h("div", { class: "ax-split-view__pane", style: { flexBasis: 100 - ratio.value + "%" } }, panes[1])]); };
  },
});

export interface VuePanel extends WorkspacePanel { content?: unknown }
export type VueTab = WorkspaceTab & { content?: unknown };

export const AxiomPanelGroup = defineComponent({
  name: "AxiomPanelGroup", props: { orientation: { type: String as PropType<PanelOrientation>, default: "horizontal" }, panels: { type: Array as PropType<VuePanel[]>, required: true }, label: { type: String, default: "面板组" } }, emits: ["change", "update:panels", "reorder"],
  setup(props, { slots, emit }) {
    const instance = getCurrentInstance();
    const container = ref<HTMLElement>();
    const drag = ref<{ index: number; position: number } | null>(null);
    let panelDrag: number | null = null;
    const position = (event: PointerEvent) => props.orientation === "horizontal" ? event.clientX : event.clientY;
    const update = (panels: VuePanel[]) => { emit("update:panels", panels); emit("change", panels); };
    const resize = (index: number, delta: number) => { const measured = container.value ? sizeOf(container.value, props.orientation) : 0; const extent = measured > 0 ? measured : props.panels.reduce((sum, panel) => sum + Math.max(1, panel.size), 0); update(resizePanelPair(props.panels, index, delta, extent) as VuePanel[]); };
    const movePanel = (from: number, to: number) => { if (from !== to && from >= 0 && to >= 0 && from < props.panels.length && to < props.panels.length) emit("reorder", from, to); };
    const toggleCollapsed = (index: number) => update(props.panels.map((entry, panelIndex) => panelIndex === index ? { ...entry, collapsed: !entry.collapsed, maximized: false } : entry));
    const toggleMaximized = (index: number) => update(props.panels.map((entry, panelIndex) => panelIndex === index ? { ...entry, maximized: !entry.maximized, collapsed: false } : entry.maximized ? { ...entry, maximized: false } : entry));
    const canReorder = () => Boolean(instance?.vnode.props?.onReorder);
    return () => {
      const maximizedIndex = props.panels.findIndex((panel) => panel.maximized);
      return h("div", { ref: container, role: "group", "aria-label": props.label, class: ["ax-panel-group", props.orientation === "vertical" && "ax-panel-group--vertical"] }, props.panels.map((panel, index) => {
        if (maximizedIndex >= 0 && index !== maximizedIndex) return null;
        return h("div", { key: panel.id, class: ["ax-panel-group__item", panel.collapsed && "is-collapsed", panel.maximized && "is-maximized"], style: { flex: panel.maximized ? "1 1 100%" : panel.collapsed ? "0 0 auto" : panel.size + " 1 0%" }, onDragover: (event: DragEvent) => { if (panelDrag !== null && panelDrag !== index) event.preventDefault(); }, onDrop: (event: DragEvent) => { event.preventDefault(); const from = panelDrag; panelDrag = null; if (from !== null) movePanel(from, index); } }, [
          canReorder() && props.panels.length > 1 && maximizedIndex < 0 ? h("button", { type: "button", class: "ax-panel-group__reorder", draggable: true, "aria-label": "拖动重排面板，或按 Alt 加方向键移动", onDragstart: (event: DragEvent) => { panelDrag = index; if (event.dataTransfer) { event.dataTransfer.effectAllowed = "move"; event.dataTransfer.setData("text/plain", panel.id); } }, onDragend: () => { panelDrag = null; }, onKeydown: (event: KeyboardEvent) => { if (!event.altKey) return; const target = event.key === "Home" ? 0 : event.key === "End" ? props.panels.length - 1 : event.key === "ArrowLeft" || event.key === "ArrowUp" ? index - 1 : event.key === "ArrowRight" || event.key === "ArrowDown" ? index + 1 : index; if (target !== index) { event.preventDefault(); movePanel(index, target); } } }, [h(AxiomIcon, { name: "more-horizontal", size: 14 })]) : null,
          h("div", { class: "ax-panel-group__content" }, slots.panel ? slots.panel({ panel, index }) : [h("section", { class: "ax-workspace-panel" }, [h(AxiomPanelHeader, { title: panel.title ?? panel.id }, { actions: () => [h("button", { type: "button", class: "ax-panel-icon-button", "aria-label": panel.maximized ? "还原面板" : "最大化面板", onClick: () => toggleMaximized(index) }, [h(AxiomIcon, { name: panel.maximized ? "minimize" : "maximize", size: 14 })]), h("button", { type: "button", class: "ax-panel-icon-button", "aria-label": (panel.collapsed ? "展开" : "折叠") + "面板", onClick: () => toggleCollapsed(index) }, [h(AxiomIcon, { name: panel.collapsed ? "chevron-right" : "chevron-down", size: 14 })])] }), h("div", { class: "ax-workspace-panel__body" }, panel.content as VNode[])])]),
          maximizedIndex < 0 && index < props.panels.length - 1 ? h("button", { type: "button", class: "ax-panel-group__handle", role: "separator", "aria-label": "调整相邻面板", "aria-orientation": props.orientation, onPointerdown: (event: PointerEvent) => { drag.value = { index, position: position(event) }; if (event.currentTarget instanceof HTMLElement) event.currentTarget.setPointerCapture?.(event.pointerId); }, onPointermove: (event: PointerEvent) => { if (drag.value) { const next = position(event); resize(index, next - drag.value.position); drag.value.position = next; } }, onPointerup: () => { drag.value = null; }, onPointercancel: () => { drag.value = null; }, onKeydown: (event: KeyboardEvent) => { if (event.key === "Home") { event.preventDefault(); resize(index, -10000); } else if (event.key === "End") { event.preventDefault(); resize(index, 10000); } else if (event.key === "ArrowLeft" || event.key === "ArrowUp") { event.preventDefault(); resize(index, -16); } else if (event.key === "ArrowRight" || event.key === "ArrowDown") { event.preventDefault(); resize(index, 16); } } }) : null,
        ]);
      }));
    };
  },
});

export const AxiomWorkspace = defineComponent({
  name: "AxiomWorkspace", props: { title: { type: [String, Number, Object, Array] as PropType<unknown>, default: "工作区" }, actions: { type: [String, Number, Object, Array] as PropType<unknown> }, orientation: { type: String as PropType<PanelOrientation>, default: "horizontal" }, panels: { type: Array as PropType<VuePanel[]>, required: true } }, emits: ["change", "update:panels", "reorder"],
  setup(props, { slots, emit }) { return () => h("div", { class: "ax-workspace" }, [h("header", { class: "ax-workspace__header" }, [h(AxiomPanelHeader, { title: props.title, actions: props.actions }), h(AxiomPanelToolbar, null, { default: () => [h("span", { class: "ax-workspace__hint" }, "拖动或使用方向键调整面板")] })]), h(AxiomPanelGroup, { orientation: props.orientation, panels: props.panels, "onUpdate:panels": (next: VuePanel[]) => emit("update:panels", next), onChange: (next: VuePanel[]) => emit("change", next), onReorder: (from: number, to: number) => emit("reorder", from, to) }, slots)]); },
});

export const AxiomDockLayout = defineComponent({
  name: "AxiomDockLayout", props: { initial: { type: Object as PropType<WorkspaceState>, required: true }, label: { type: String, default: "停靠布局" } }, emits: ["change", "reorder"],
  setup(props, { slots, emit }) {
    const state = ref(normalizeWorkspaceState(props.initial));
    const update = (panels: VuePanel[]) => { state.value = { ...state.value, panels: panels.map(({ content: _content, ...panel }) => panel) }; emit("change", state.value); };
    const reorder = (from: number, to: number) => { state.value = { ...state.value, panels: reorderPanels(state.value.panels, from, to) }; emit("change", state.value); emit("reorder", from, to); };
    return () => h("div", { class: "ax-dock-layout", "data-layout-version": state.value.version, "aria-label": props.label }, [h(AxiomPanelGroup, { orientation: state.value.orientation, panels: state.value.panels, onChange: update, onReorder: reorder }, slots)]);
  },
});
export function serializeDockLayout(state: WorkspaceState): string { return JSON.stringify(normalizeWorkspaceState(state)); }
export function restoreDockLayout(json: string): WorkspaceState { return normalizeWorkspaceState(JSON.parse(json)); }

export const AxiomDraggableTabs = defineComponent({
  name: "AxiomDraggableTabs", props: { tabs: { type: Array as PropType<VueTab[]>, required: true }, activeId: String, idPrefix: String, label: { type: String, default: "标签页" } }, emits: ["select", "close", "reorder"],
  setup(props, { emit }) {
    const generated = "ax-workbench-tab-" + useId(); const buttons: Array<HTMLButtonElement | null> = []; let dragging: number | null = null;
    const move = (from: number, to: number) => { if (from !== to && to >= 0 && to < props.tabs.length) { emit("reorder", from, to); focusSoon(buttons[to]); } };
    return () => { const active = props.tabs.findIndex((tab) => tab.id === props.activeId && !tab.disabled); const focusIndex = active >= 0 ? active : props.tabs.findIndex((tab) => !tab.disabled); const prefix = props.idPrefix ?? generated; return h("div", { role: "tablist", "aria-label": props.label, class: "ax-draggable-tabs" }, props.tabs.map((tab, index) => { const title = String(tab.title); return h("div", { key: tab.id, role: "presentation", class: ["ax-draggable-tab", index === active && "is-active", tab.disabled && "is-disabled"], draggable: !tab.disabled, onDragstart: (event: DragEvent) => { dragging = index; event.dataTransfer?.setData("text/plain", tab.id); }, onDragover: (event: DragEvent) => { if (dragging !== null) event.preventDefault(); }, onDrop: (event: DragEvent) => { event.preventDefault(); if (dragging !== null) move(dragging, index); dragging = null; }, onDragend: () => { dragging = null; } }, [h("button", { ref: (node: unknown) => { buttons[index] = node as HTMLButtonElement | null; }, id: prefix + "-" + tab.id, type: "button", role: "tab", "aria-selected": index === active, tabindex: index === focusIndex ? 0 : -1, disabled: tab.disabled, class: "ax-draggable-tab__trigger", onClick: () => emit("select", tab.id), onKeydown: (event: KeyboardEvent) => { if ((event.key === "Delete" || event.key === "Backspace") && tab.closable !== false) { event.preventDefault(); emit("close", tab.id); return; } if (event.altKey && (event.key === "ArrowLeft" || event.key === "ArrowRight")) { event.preventDefault(); move(index, index + (event.key === "ArrowLeft" ? -1 : 1)); return; } const enabledIndexes = props.tabs.flatMap((item, itemIndex) => item.disabled ? [] : [itemIndex]); const enabledAt = enabledIndexes.indexOf(index); if (enabledAt < 0) return; const next = enabledIndexes[moveFocusIndex(enabledAt, enabledIndexes.length, event.key)] ?? index; if (next !== index) { event.preventDefault(); buttons[next]?.focus(); emit("select", props.tabs[next]!.id); } } }, title), tab.closable !== false ? h("button", { type: "button", class: "ax-draggable-tab__close", "aria-label": "关闭 " + title, disabled: tab.disabled, onClick: () => emit("close", tab.id) }, [h(AxiomIcon, { name: "x", size: 12 })]) : null]); })); };
  },
});

export const AxiomTabGroup = defineComponent({
  name: "AxiomTabGroup", props: { tabs: { type: Array as PropType<VueTab[]>, required: true }, activeId: String, label: { type: String, default: "标签页" } }, emits: ["select", "close", "reorder"],
  setup(props, { emit }) { const prefix = "ax-workbench-tab-" + useId(); return () => { const active = props.tabs.find((tab) => tab.id === props.activeId && !tab.disabled) ?? props.tabs.find((tab) => !tab.disabled); return h("div", { class: "ax-tab-group" }, [h(AxiomDraggableTabs, { tabs: props.tabs, ...(active ? { activeId: active.id } : {}), idPrefix: prefix, label: props.label, onSelect: (id: string) => emit("select", id), onClose: (id: string) => emit("close", id), onReorder: (from: number, to: number) => emit("reorder", from, to) }), active ? h("div", { id: prefix + "-panel-" + active.id, role: "tabpanel", "aria-labelledby": prefix + "-" + active.id, class: "ax-tab-group__panel" }, active.content as VNode[]) : h("div", { role: "tabpanel", class: "ax-tab-group__empty" }, "没有打开的标签页")]); }; },
});

export const AxiomPanelHeader = defineComponent({
  name: "AxiomPanelHeader", props: { title: { type: [String, Number, Object, Array] as PropType<unknown>, required: true }, subtitle: { type: [String, Number, Object, Array] as PropType<unknown> }, actions: { type: [String, Number, Object, Array] as PropType<unknown> } },
  setup(props, { slots }) { return () => { const subtitle = slots.subtitle ? slots.subtitle() : props.subtitle; const actions = slots.actions ? slots.actions() : props.actions; return h("header", { class: "ax-panel-header" }, [h("div", { class: "ax-panel-header__copy" }, [h("div", { class: "ax-panel-header__title" }, slots.title ? slots.title() : props.title as VNode[]), subtitle !== undefined ? h("div", { class: "ax-panel-header__subtitle" }, subtitle as VNode[]) : null]), actions !== undefined ? h("div", { class: "ax-panel-header__actions" }, actions as VNode[]) : null]); }; },
});
export const AxiomPanelToolbar = defineComponent({
  name: "AxiomPanelToolbar", props: { label: { type: String, default: "面板工具" } },
  setup(props, { slots }) { return () => h("div", { role: "toolbar", "aria-label": props.label, class: "ax-panel-toolbar" }, slots.default?.()); },
});

