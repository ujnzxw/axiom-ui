/**
 * @file combobox.ts
 * @author zhaoxiaowei
 * @date 2026/12/16
 * @responsibility 实现与 React 版本行为一致的 Vue 组合框，支持筛选、方向键和标准 ARIA 关系。
 */
import { computed, defineComponent, h, ref, useId, watch, type PropType } from "vue";
import { AxiomIcon } from "./primitives.js";

export interface VueComboboxOption { value: string; label: string; disabled?: boolean; description?: string; }

export const AxiomCombobox = defineComponent({
  name: "AxiomCombobox",
  props: {
    options: { type: Array as PropType<readonly VueComboboxOption[]>, required: true },
    label: { type: String, required: true },
    modelValue: { type: String, default: "" },
    placeholder: { type: String, default: "输入或选择" },
    emptyText: { type: String, default: "没有匹配项" },
    name: String,
    disabled: Boolean,
    id: String,
  },
  emits: ["update:modelValue"],
  setup(props, { emit, attrs }) {
    const generated = useId(); const inputId = props.id ?? `${generated}-input`; const listId = `${generated}-list`;
    const selected = ref(props.modelValue);
    const labelFor = (value: string) => props.options.find((item) => item.value === value)?.label ?? "";
    const query = ref(labelFor(selected.value));
    const open = ref(false); const active = ref(0);
    watch(() => props.modelValue, (value) => { selected.value = value; if (!open.value) query.value = labelFor(value); });
    watch(() => props.options, () => { if (!open.value) query.value = labelFor(selected.value); }, { deep: true });
    const filtered = computed(() => {
      const needle = query.value.trim().toLowerCase(); const selectedText = labelFor(selected.value);
      return props.options.filter((item) => !needle || query.value === selectedText || `${item.label} ${item.value}`.toLowerCase().includes(needle));
    });
    const choose = (option: VueComboboxOption | undefined) => {
      if (!option || option.disabled) return;
      selected.value = option.value; query.value = option.label; open.value = false; emit("update:modelValue", option.value);
    };
    const move = (direction: 1 | -1 | "first" | "last") => {
      const list = filtered.value; if (!list.length) return;
      let next = direction === "first" ? 0 : direction === "last" ? list.length - 1 : active.value;
      for (let attempts = 0; attempts < list.length; attempts += 1) {
        if (typeof direction === "number") next = (next + direction + list.length) % list.length;
        else if (direction === "first") next = (next + 1) % list.length; else next = (next - 1 + list.length) % list.length;
        if (!list[next]?.disabled) { active.value = next; return; }
      }
    };
    return () => {
      const list = filtered.value; const current = list[active.value];
      const activeId = open.value && current ? `${generated}-option-${props.options.indexOf(current)}` : undefined;
      return h("div", { ...attrs, class: ["ax-combobox", attrs.class], onFocusout: (event: FocusEvent) => { if (!(event.currentTarget as HTMLElement).contains(event.relatedTarget as Node | null)) { open.value = false; query.value = labelFor(selected.value); } } }, [
        h("label", { class: "ax-label", for: inputId }, props.label),
        h("div", { class: "ax-combobox__control" }, [
          h("input", {
            id: inputId, name: props.name, class: "ax-input ax-combobox__input", role: "combobox", "aria-expanded": open.value,
            "aria-controls": listId, "aria-autocomplete": "list", "aria-activedescendant": activeId, autocomplete: "off",
            value: query.value, placeholder: props.placeholder, disabled: props.disabled,
            onFocus: () => { open.value = true; }, onClick: () => { open.value = true; },
            onInput: (event: Event) => { const next = (event.target as HTMLInputElement).value; query.value = next; open.value = true; active.value = 0; if (!next && selected.value) { selected.value = ""; emit("update:modelValue", ""); } },
            onKeydown: (event: KeyboardEvent) => {
              if (event.key === "ArrowDown" || event.key === "ArrowUp") { event.preventDefault(); if (!open.value) { open.value = true; return; } move(event.key === "ArrowDown" ? 1 : -1); }
              else if (event.key === "Home" && open.value) { event.preventDefault(); move("first"); }
              else if (event.key === "End" && open.value) { event.preventDefault(); move("last"); }
              else if (event.key === "Enter" && open.value) { event.preventDefault(); choose(list[active.value]); }
              else if (event.key === "Escape" && open.value) { event.preventDefault(); open.value = false; query.value = labelFor(selected.value); }
              else if (event.key === "Tab") open.value = false;
            },
          }),
          h(AxiomIcon, { name: "chevron-down", size: 16 }),
        ]),
        open.value ? h("div", { id: listId, role: "listbox", "aria-label": props.label, class: "ax-popover ax-combobox__list" }, list.length ? list.map((option) => {
          const index = props.options.indexOf(option);
          return h("button", {
            key: option.value, id: `${generated}-option-${index}`, type: "button", role: "option", tabindex: -1,
            "aria-selected": option.value === selected.value, "aria-disabled": option.disabled || undefined, disabled: option.disabled,
            "data-active": list[active.value] === option || undefined, class: "ax-combobox__option",
            onMousedown: (event: MouseEvent) => event.preventDefault(),
            onMouseenter: () => { const next = list.indexOf(option); if (!option.disabled) active.value = next; },
            onClick: () => choose(option),
          }, [h("span", option.label), option.description ? h("small", option.description) : null]);
        }) : h("div", { class: "ax-combobox__empty", role: "status" }, props.emptyText)) : null,
      ]);
    };
  },
});
