/**
 * @file vue-commands.ts
 * @author zhaoxiaowei
 * @date 2026/12/16
 * @responsibility Provide Vue command registry, scoped shortcuts, recording and conflict presentation.
 */
import { computed, defineComponent, h, inject, onBeforeUnmount, onMounted, provide, ref, watch, type PropType } from "vue";
import { AxiomButton, AxiomCommandPalette as CoreCommandPalette, AxiomIcon } from "@ujnzxw/axiom-vue";
import { createCommandRegistry, detectPlatform, findShortcutConflicts, formatShortcut, isEditableTarget, matchesCommandScope, matchesShortcut, shortcutFromKeyboard, type CommandDefinition, type CommandRegistryStore, type ShortcutConflict as ConflictRecord, type ShortcutSpec } from "./core.js";

const REGISTRY = Symbol("axiom.command.registry");
const SCOPE = Symbol("axiom.command.scope");
export function useAxiomCommandRegistry(): CommandRegistryStore { return inject(REGISTRY, null) ?? createCommandRegistry(); }

export const AxiomCommandRegistry = defineComponent({
  name: "AxiomCommandRegistry", props: { registry: Object as PropType<CommandRegistryStore>, commands: { type: Array as PropType<readonly CommandDefinition[]>, default: () => [] } },
  setup(props, { slots }) { const store = props.registry ?? createCommandRegistry(); provide(REGISTRY, store); provide(SCOPE, ref("global")); let disposers: Array<() => void> = []; const register = () => { for (const dispose of disposers) dispose(); disposers = props.commands.map((command) => store.register(command)); }; watch(() => props.commands, register, { immediate: true, deep: true }); onBeforeUnmount(() => { for (const dispose of disposers) dispose(); }); return () => h("div", { class: "ax-command-registry" }, slots.default?.()); },
});
export const AxiomCommandScope = defineComponent({
  name: "AxiomCommandScope", props: { scope: { type: String, default: "global" } },
  setup(props, { slots }) { const parent = inject(SCOPE, ref("global")); provide(REGISTRY, useAxiomCommandRegistry()); provide(SCOPE, computed(() => props.scope || parent.value)); return () => h("div", { class: "ax-command-scope" }, slots.default?.()); },
});

export const AxiomCommand = defineComponent({
  name: "AxiomCommand", props: { id: { type: String, required: true }, title: { type: String, required: true }, group: String, description: String, keywords: Array as PropType<readonly string[]>, shortcut: Object as PropType<ShortcutSpec>, scopes: Array as PropType<readonly string[]>, disabled: { type: Boolean, default: false } }, emits: ["run"],
  setup(props, { slots, emit }) {
    const registry = useAxiomCommandRegistry(); const parent = inject(SCOPE, ref("global")); const platform = detectPlatform(); let dispose: (() => void) | undefined; let detach: (() => void) | undefined; const contextScope = computed(() => parent.value); const scope = computed(() => props.scopes?.[0] ?? contextScope.value);
    const register = () => { dispose?.(); dispose = registry.register({ id: props.id, title: props.title, ...(props.group === undefined ? {} : { group: props.group }), ...(props.description === undefined ? {} : { description: props.description }), ...(props.keywords === undefined ? {} : { keywords: props.keywords }), ...(props.shortcut === undefined ? {} : { shortcut: props.shortcut }), scopes: props.scopes?.length ? props.scopes : [scope.value], disabled: props.disabled, run: () => emit("run") }, scope.value); };
    watch(() => [props.id, props.title, props.group, props.description, props.keywords, props.shortcut, props.scopes, props.disabled, scope.value], register, { immediate: true, deep: true });
    onMounted(() => { const onKey = (event: KeyboardEvent) => { if (props.shortcut && !props.disabled && (!isEditableTarget(event.target) || Boolean(props.shortcut.mod) || Boolean(props.shortcut.alt)) && matchesCommandScope(props.scopes, contextScope.value) && matchesShortcut(event, props.shortcut, platform)) { event.preventDefault(); emit("run"); } }; document.addEventListener("keydown", onKey); detach = () => document.removeEventListener("keydown", onKey); });
    onBeforeUnmount(() => { dispose?.(); detach?.(); });
    return () => slots.default ? h("span", { class: "ax-shortcut" }, [slots.default(), props.shortcut ? h("kbd", { class: "ax-kbd" }, formatShortcut(props.shortcut, platform)) : null]) : null;
  },
});
export const AxiomShortcut = AxiomCommand;

export const AxiomCommandGroup = defineComponent({
  name: "AxiomCommandGroup", props: { label: { type: String, required: true }, commands: { type: Array as PropType<readonly CommandDefinition[]>, required: true }, empty: { type: String, default: "没有可用命令" } }, emits: ["run"],
  setup(props, { emit }) { return () => h("div", { role: "group", "aria-label": props.label, class: "ax-workbench-command-group" }, [h("div", { class: "ax-workbench-command-group__label" }, props.label), props.commands.length ? props.commands.map((command) => h("button", { key: command.id, type: "button", class: "ax-workbench-command-item", disabled: command.disabled, onClick: () => { if (!command.disabled) { command.run?.(); emit("run", command.id); } } }, [h("span", null, [h("strong", null, command.title), command.description ? h("small", null, command.description) : null]), command.shortcut ? h("kbd", { class: "ax-kbd" }, formatShortcut(command.shortcut)) : null])) : h("div", { class: "ax-workbench-empty" }, props.empty)]); },
});

export const AxiomShortcutRecorder = defineComponent({
  name: "AxiomShortcutRecorder", props: { value: Object as PropType<ShortcutSpec>, platform: { type: String as PropType<"mac" | "other">, default: detectPlatform() }, label: { type: String, default: "录制快捷键" } }, emits: ["update:value", "change"],
  setup(props, { emit }) { const recording = ref(false); const set = (next: ShortcutSpec | undefined) => { emit("update:value", next); emit("change", next); }; return () => h("div", { class: "ax-shortcut-recorder" }, [h("button", { type: "button", class: ["ax-shortcut-recorder__capture", recording.value && "is-recording"], "aria-label": props.label, "aria-pressed": recording.value, onClick: () => { recording.value = true; }, onBlur: () => { recording.value = false; }, onKeydown: (event: KeyboardEvent) => { if (!recording.value) return; event.preventDefault(); event.stopPropagation(); if (event.key === "Escape") { recording.value = false; return; } if (event.key === "Backspace" || event.key === "Delete") { set(undefined); recording.value = false; return; } const next = shortcutFromKeyboard({ key: event.key, metaKey: event.metaKey, ctrlKey: event.ctrlKey, shiftKey: event.shiftKey, altKey: event.altKey }, props.platform); if (next) { set(next); recording.value = false; } } }, recording.value ? "请按下新的快捷键…" : props.value ? formatShortcut(props.value, props.platform) : "未设置"), h(AxiomButton, { size: "xs", variant: "ghost", disabled: !props.value, onClick: () => set(undefined) }, () => "清除")]); },
});

export const AxiomShortcutConflict = defineComponent({
  name: "AxiomShortcutConflict", props: { conflicts: { type: Array as PropType<readonly ConflictRecord[]>, required: true }, label: { type: String, default: "快捷键冲突" } },
  setup(props) { return () => props.conflicts.length ? h("div", { class: "ax-shortcut-conflict ax-shortcut-conflict--danger", role: "alert", "aria-label": props.label }, [h(AxiomIcon, { name: "alert-triangle", size: 16 }), h("div", null, [h("strong", null, props.conflicts.length + " 项快捷键冲突"), h("ul", null, props.conflicts.map((conflict) => h("li", { key: conflict.commandIds.join("-") + conflict.shortcut }, [h("kbd", { class: "ax-kbd" }, conflict.shortcut), " " + conflict.commandIds.join(" 与 ") + "（" + conflict.scope + "）"])))])]) : h("div", { class: "ax-shortcut-conflict", role: "status" }, [h(AxiomIcon, { name: "circle-check", size: 16 }), "未发现快捷键冲突"]); },
});

export const AxiomKeyboardHints = defineComponent({
  name: "AxiomKeyboardHints", props: { items: { type: Array as PropType<readonly { id?: string; keys: ShortcutSpec | string; label: string }[]>, required: true }, platform: { type: String as PropType<"mac" | "other">, default: detectPlatform() }, label: { type: String, default: "快捷键提示" } },
  setup(props) { return () => h("ul", { "aria-label": props.label, class: "ax-keyboard-hints" }, props.items.map((item, index) => h("li", { key: item.id ?? item.label + index }, [h("span", null, item.label), h("kbd", { class: "ax-kbd" }, typeof item.keys === "string" ? item.keys : formatShortcut(item.keys, props.platform))]))); },
});

export const AxiomCommandPalette = defineComponent({
  name: "AxiomCommandPalette", props: { open: Boolean, registry: Object as PropType<CommandRegistryStore>, scope: { type: String, default: "global" }, title: { type: String, default: "命令面板" }, placeholder: { type: String, default: "搜索命令" }, emptyText: { type: String, default: "没有匹配的命令" } }, emits: ["close"],
  setup(props, { emit }) { const local = useAxiomCommandRegistry(); const version = ref(0); let unsubscribe: (() => void) | undefined; onMounted(() => { unsubscribe = (props.registry ?? local).subscribe(() => { version.value += 1; }); }); onBeforeUnmount(() => unsubscribe?.()); return () => { const active = props.registry ?? local; return h(CoreCommandPalette, { open: props.open, title: props.title, placeholder: props.placeholder, emptyText: props.emptyText, onClose: () => emit("close"), commands: active.list(props.scope).map((command) => ({ id: command.id, label: command.title, ...(command.description === undefined ? {} : { description: command.description }), ...(command.group === undefined ? {} : { group: command.group }), ...(command.keywords === undefined ? {} : { keywords: command.keywords }), ...(command.shortcut === undefined ? {} : { shortcut: formatShortcut(command.shortcut) }), ...(command.disabled ? { disabled: true } : {}), onSelect: () => { active.execute(command.id, props.scope); } })), "data-command-version": version.value }); }; },
});
export { findShortcutConflicts };

