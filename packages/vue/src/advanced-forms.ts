/**
 * @file advanced-forms.ts
 * @author zhaoxiaowei
 * @date 2026/12/16
 * @responsibility 提供与 React 对齐的 Vue 高级表单原语，保持原生语义、受控状态与主题 Token。
 */
import { computed, defineComponent, getCurrentInstance, h, mergeProps, nextTick, onBeforeUnmount, ref, useId, watch, type PropType, type VNode } from "vue";
import { AxiomButton, AxiomIcon, AxiomIconButton, AxiomInput, AxiomProgress, AxiomSelect, AxiomSwitch } from "./primitives.js";
import { AxiomCombobox, type VueComboboxOption } from "./combobox.js";
import { AxiomCheckbox, AxiomField, AxiomRadio } from "./advanced.js";
import { AxiomFileUpload } from "./file-upload.js";

const cls = (...values: Array<string | false | undefined>) => values.filter(Boolean).join(" ");
const omitClass = (attrs: Record<string, unknown>) => Object.fromEntries(Object.entries(attrs).filter(([key]) => key !== "class"));
const fieldProps = (props: { label: string; hint?: string | undefined; error?: string | undefined; htmlFor?: string | undefined }): { label: string; hint?: string; error?: string; htmlFor?: string } => ({
  label: props.label,
  ...(props.hint !== undefined ? { hint: props.hint } : {}),
  ...(props.error !== undefined ? { error: props.error } : {}),
  ...(props.htmlFor !== undefined ? { htmlFor: props.htmlFor } : {}),
});
export interface VueFormOption extends VueComboboxOption { readonly value: string; readonly label: string; }

const numberProps = {
  label: { type: String, required: true }, hint: String, error: String,
  modelValue: { type: Number as PropType<number | null>, default: undefined },
  defaultValue: { type: Number as PropType<number | null>, default: null },
  min: Number, max: Number, step: { type: Number, default: 1 }, precision: Number,
  invalid: Boolean, disabled: Boolean, readonly: Boolean, id: String, name: String, placeholder: String, className: String,
} as const;
const createNumberInput = (name: string, controls: boolean) => defineComponent({
  name, inheritAttrs: false,
  props: numberProps,
  emits: ["update:modelValue", "blur"],
  setup(props, { emit, attrs }) {
    const generated = useId(); const inputId = props.id ?? generated; const inner = ref<number | null>(props.defaultValue);
    const current = computed(() => props.modelValue !== undefined ? props.modelValue : inner.value);
    const tidy = (value: number) => {
      const rounded = props.precision === undefined ? value : Number(value.toFixed(Math.max(0, props.precision)));
      return Math.min(props.max ?? Infinity, Math.max(props.min ?? -Infinity, rounded));
    };
    const commit = (next: number | null, clamp = true) => {
      const normalized = next === null || !Number.isFinite(next) ? null : clamp ? tidy(next) : next;
      if (props.modelValue === undefined) inner.value = normalized; emit("update:modelValue", normalized);
    };
    const stepBy = (direction: 1 | -1) => { if (!props.disabled && !props.readonly) commit((current.value ?? props.min ?? 0) + direction * props.step); };
    const onKeydown = (event: KeyboardEvent) => { if (event.key === "ArrowUp") { event.preventDefault(); stepBy(1); } else if (event.key === "ArrowDown") { event.preventDefault(); stepBy(-1); } };
    return () => {
      const value = current.value; const atMin = value !== null && props.min !== undefined && value <= props.min; const atMax = value !== null && props.max !== undefined && value >= props.max;
      const input = h(AxiomInput, mergeProps(omitClass(attrs), {
        id: inputId, name: props.name, type: "number", inputmode: "decimal", placeholder: props.placeholder,
        modelValue: value === null ? "" : String(value), min: props.min, max: props.max, step: props.step,
        disabled: props.disabled, readonly: props.readonly || undefined, invalid: props.invalid, class: controls ? "ax-number-input__field" : undefined,
        "onUpdate:modelValue": (raw: string) => { if (raw === "") commit(null); else { const next = Number(raw); if (Number.isFinite(next)) commit(next, false); } },
        onKeydown, onBlur: (event: FocusEvent) => { if (value !== null) commit(value); emit("blur", event); },
      }));
      return h(AxiomField, fieldProps({ label: props.label, hint: props.hint, error: props.error, htmlFor: inputId }), () => h("div", { class: ["ax-number-input", controls && "ax-number-input--stepper", props.className, attrs.class], "data-disabled": props.disabled || undefined }, [
        controls ? h(AxiomIconButton, { icon: "minus", label: "减少" + props.label, size: "sm", variant: "ghost", disabled: Boolean(props.disabled || props.readonly || atMin), onClick: () => stepBy(-1) }) : null,
        input,
        controls ? h(AxiomIconButton, { icon: "plus", label: "增加" + props.label, size: "sm", variant: "ghost", disabled: Boolean(props.disabled || props.readonly || atMax), onClick: () => stepBy(1) }) : null,
      ]));
    };
  },
});

/** 原生数值输入，保持受控/非受控、边界、精度和键盘步进一致。 */
export const AxiomNumberInput = createNumberInput("AxiomNumberInput", false);
/** 数值步进是 NumberInput 的 controls variant，共用边界与输入行为。 */
export const AxiomNumberStepper = createNumberInput("AxiomNumberStepper", true);

const temporalProps = {
  label: { type: String, required: true }, hint: String, error: String, modelValue: String,
  defaultValue: { type: String, default: "" }, clearable: { type: Boolean, default: true }, invalid: Boolean, disabled: Boolean, readonly: Boolean,
  min: String, max: String, step: String, id: String, name: String, className: String,
} as const;
const createTemporalPicker = (name: string, type: "date" | "time" | "datetime-local") => defineComponent({
  name, inheritAttrs: false,
  props: temporalProps,
  emits: ["update:modelValue"],
  setup(props, { attrs, emit }) {
    const generated = useId(); const inputId = props.id ?? generated; const inner = ref(props.defaultValue || ""); const current = computed(() => props.modelValue !== undefined ? props.modelValue : inner.value);
    const commit = (next: string) => { if (props.modelValue === undefined) inner.value = next; emit("update:modelValue", next); };
    return () => h(AxiomField, fieldProps({ label: props.label, hint: props.hint, error: props.error, htmlFor: inputId }), () => h("div", { class: ["ax-temporal-input", props.className, attrs.class] }, [
      h(AxiomInput, mergeProps(omitClass(attrs), { id: inputId, name: props.name, type, modelValue: current.value, disabled: props.disabled, readonly: props.readonly || undefined, invalid: Boolean(props.invalid || props.error), min: props.min, max: props.max, step: props.step, "onUpdate:modelValue": commit })),
      props.clearable && current.value && !props.disabled && !props.readonly ? h(AxiomIconButton, { icon: "x", label: "清空" + props.label, size: "sm", variant: "ghost", onClick: () => commit("") }) : null,
    ]));
  },
});

export const AxiomDatePicker = createTemporalPicker("AxiomDatePicker", "date");
export const AxiomTimePicker = createTemporalPicker("AxiomTimePicker", "time");
export const AxiomDateTimePicker = createTemporalPicker("AxiomDateTimePicker", "datetime-local");

/** 搜索选择复用 Combobox 的过滤与键盘关系，并委托宿主控制清空值。 */
export const AxiomSearchableSelect = defineComponent({
  name: "AxiomSearchableSelect", inheritAttrs: false,
  props: { options: { type: Array as PropType<readonly VueFormOption[]>, required: true }, label: { type: String, required: true }, modelValue: String, defaultValue: { type: String, default: "" }, placeholder: String, emptyText: String, clearable: Boolean, disabled: Boolean, name: String, id: String, className: String },
  emits: ["update:modelValue"],
  setup(props, { attrs, emit }) {
    const inner = ref(props.defaultValue); const current = computed(() => props.modelValue !== undefined ? props.modelValue : inner.value);
    const commit = (next: string) => { if (props.modelValue === undefined) inner.value = next; emit("update:modelValue", next); };
    return () => h("div", { class: ["ax-searchable-select", props.className, attrs.class] }, [
      h(AxiomCombobox, {
        options: props.options, label: props.label, modelValue: current.value,
        ...(props.placeholder !== undefined ? { placeholder: props.placeholder } : {}),
        ...(props.emptyText !== undefined ? { emptyText: props.emptyText } : {}),
        ...(props.name !== undefined ? { name: props.name } : {}),
        ...(props.disabled !== undefined ? { disabled: props.disabled } : {}),
        ...(props.id !== undefined ? { id: props.id } : {}),
        "onUpdate:modelValue": commit,
      }),
      props.clearable && current.value && !props.disabled ? h(AxiomIconButton, { icon: "x", label: "清空" + props.label, size: "xs", variant: "ghost", onClick: () => commit("") }) : null,
    ]);
  },
});

/** 原生单选下拉，可选清空并回传空字符串。 */
export const AxiomClearableSelect = defineComponent({
  name: "AxiomClearableSelect", inheritAttrs: false,
  props: { label: { type: String, required: true }, options: { type: Array as PropType<readonly VueFormOption[]>, required: true }, modelValue: String, defaultValue: { type: String, default: "" }, placeholder: { type: String, default: "请选择" }, clearable: { type: Boolean, default: true }, hint: String, error: String, invalid: Boolean, id: String, name: String, disabled: Boolean, className: String },
  emits: ["update:modelValue"],
  setup(props, { attrs, emit }) {
    const generated = useId(); const inputId = props.id ?? generated; const inner = ref(props.defaultValue); const current = computed(() => props.modelValue !== undefined ? props.modelValue : inner.value);
    const commit = (next: string) => { if (props.modelValue === undefined) inner.value = next; emit("update:modelValue", next); };
    return () => h(AxiomField, fieldProps({ label: props.label, hint: props.hint, error: props.error, htmlFor: inputId }), () => h("div", { class: ["ax-clearable-select", props.className, attrs.class] }, [
      h(AxiomSelect, mergeProps(omitClass(attrs), { id: inputId, name: props.name, modelValue: current.value, disabled: Boolean(props.disabled), invalid: Boolean(props.invalid || props.error), "onUpdate:modelValue": commit }), () => [h("option", { value: "" }, props.placeholder), ...props.options.map((option) => h("option", { key: option.value, value: option.value, disabled: option.disabled }, option.label))]),
      props.clearable && current.value && !props.disabled ? h(AxiomIconButton, { icon: "x", label: "清空" + props.label, size: "sm", variant: "ghost", onClick: () => commit("") }) : null,
    ]));
  },
});

/** 多选触发器与列表均保留 checkbox 原生键盘语义，外部点击或 Escape 关闭。 */
export const AxiomMultiSelect = defineComponent({
  name: "AxiomMultiSelect",
  props: { options: { type: Array as PropType<readonly VueFormOption[]>, required: true }, label: { type: String, required: true }, modelValue: Array as PropType<readonly string[]>, defaultValue: { type: Array as PropType<readonly string[]>, default: () => [] }, placeholder: { type: String, default: "请选择" }, clearable: { type: Boolean, default: true }, disabled: Boolean, invalid: Boolean, hint: String, error: String, className: String },
  emits: ["update:modelValue"],
  setup(props, { emit }) {
    const id = useId(); const listId = id + "-list"; const root = ref<HTMLElement | null>(null); const trigger = ref<HTMLButtonElement | null>(null); const focusFirst = ref(false); const inner = ref<string[]>([...props.defaultValue]); const open = ref(false); const current = computed(() => props.modelValue !== undefined ? [...props.modelValue] : inner.value); const selected = computed(() => props.options.filter((option) => current.value.includes(option.value)));
    const commit = (next: string[]) => { const ordered = props.options.filter((option) => next.includes(option.value)).map((option) => option.value); if (props.modelValue === undefined) inner.value = ordered; emit("update:modelValue", ordered); };
    const toggle = (value: string) => commit(current.value.includes(value) ? current.value.filter((item) => item !== value) : [...current.value, value]);
    const outside = (event: MouseEvent) => { if (event.target && !root.value?.contains(event.target as Node)) open.value = false; };
    watch(open, async (visible) => { if (visible) { document.addEventListener("mousedown", outside); if (focusFirst.value) { focusFirst.value = false; await nextTick(); root.value?.querySelector<HTMLInputElement>(".ax-multi-select__option input:not(:disabled)")?.focus(); } } else document.removeEventListener("mousedown", outside); }); onBeforeUnmount(() => document.removeEventListener("mousedown", outside));
    return () => h(AxiomField, fieldProps({ label: props.label, hint: props.hint, error: props.error, htmlFor: id + "-trigger" }), () => h("div", { ref: root, class: cls("ax-multi-select", props.className), onKeydown: (event: KeyboardEvent) => { if (event.key === "Escape" && open.value) { event.preventDefault(); open.value = false; trigger.value?.focus(); } } }, [
      h("div", { class: "ax-multi-select__control" }, [
        h("button", { ref: trigger, id: id + "-trigger", type: "button", class: "ax-input ax-multi-select__trigger", "aria-expanded": open.value, "aria-controls": open.value ? listId : undefined, "aria-invalid": Boolean(props.invalid || props.error) || undefined, disabled: props.disabled, onClick: () => { open.value = !open.value; }, onKeydown: (event: KeyboardEvent) => { if (event.key === "ArrowDown" && !props.disabled) { event.preventDefault(); if (open.value) root.value?.querySelector<HTMLInputElement>(".ax-multi-select__option input:not(:disabled)")?.focus(); else { focusFirst.value = true; open.value = true; } } } }, [h("span", { class: selected.value.length ? undefined : "ax-text-muted" }, selected.value.length ? selected.value.map((option) => option.label).join("、") : props.placeholder), h(AxiomIcon, { name: "chevron-down", size: 16 })]),
        props.clearable && current.value.length && !props.disabled ? h(AxiomIconButton, { icon: "x", label: "清空" + props.label, size: "sm", variant: "ghost", onClick: () => commit([]) }) : null,
      ]),
      selected.value.length ? h("div", { class: "ax-multi-select__selected", role: "group", "aria-label": "已选" + props.label }, selected.value.map((option) => h("span", { key: option.value, class: "ax-badge ax-badge--neutral" }, [option.label, h("button", { type: "button", "aria-label": "移除 " + option.label, disabled: props.disabled, onClick: () => toggle(option.value) }, h(AxiomIcon, { name: "x", size: 12 }))]))) : null,
      open.value ? h("div", { id: listId, role: "group", "aria-label": props.label, class: "ax-popover ax-multi-select__list" }, props.options.length ? props.options.map((option) => h("label", { key: option.value, class: "ax-multi-select__option", "data-disabled": option.disabled || undefined }, [h("input", { type: "checkbox", checked: current.value.includes(option.value), disabled: option.disabled || props.disabled, onChange: () => toggle(option.value) }), h("span", [h("strong", option.label), option.description ? h("small", option.description) : null])])) : h("div", { role: "status", class: "ax-multi-select__empty" }, "没有可用选项")) : null,
    ]));
  },
});

function choiceSet(props: { legend: string; hint?: string | undefined; error?: string | undefined; className?: string | undefined }, children: VNode[]) {
  return h("fieldset", { class: cls("ax-choice-group", props.className) }, [props.legend ? h("legend", { class: "ax-label" }, props.legend) : null, ...children, props.hint ? h("span", { class: "ax-field__hint" }, props.hint) : null, props.error ? h("span", { class: "ax-field__error", role: "alert" }, props.error) : null]);
}

export const AxiomCheckboxGroup = defineComponent({
  name: "AxiomCheckboxGroup",
  props: { legend: { type: String, required: true }, options: { type: Array as PropType<readonly VueFormOption[]>, required: true }, modelValue: Array as PropType<readonly string[]>, defaultValue: { type: Array as PropType<readonly string[]>, default: () => [] }, disabled: Boolean, hint: String, error: String, className: String },
  emits: ["update:modelValue"],
  setup(props, { emit }) {
    const inner = ref<string[]>([...props.defaultValue]); const current = computed(() => props.modelValue !== undefined ? [...props.modelValue] : inner.value);
    const commit = (next: string[]) => { const ordered = props.options.filter((option) => next.includes(option.value)).map((option) => option.value); if (props.modelValue === undefined) inner.value = ordered; emit("update:modelValue", ordered); };
    return () => choiceSet(props, props.options.map((option) => h(AxiomCheckbox, { key: option.value, label: option.label, disabled: Boolean(props.disabled || option.disabled), modelValue: current.value.includes(option.value), "onUpdate:modelValue": (checked: boolean) => commit(checked ? [...current.value, option.value] : current.value.filter((item) => item !== option.value)) })));
  },
});

export const AxiomRadioGroup = defineComponent({
  name: "AxiomRadioGroup",
  props: { legend: { type: String, required: true }, options: { type: Array as PropType<readonly VueFormOption[]>, required: true }, modelValue: String, defaultValue: { type: String, default: "" }, disabled: Boolean, hint: String, error: String, className: String, name: String },
  emits: ["update:modelValue"],
  setup(props, { emit }) {
    const generated = useId(); const inner = ref(props.defaultValue); const current = computed(() => props.modelValue !== undefined ? props.modelValue : inner.value);
    const commit = (next: string) => { if (props.modelValue === undefined) inner.value = next; emit("update:modelValue", next); };
    return () => choiceSet(props, props.options.map((option) => h(AxiomRadio, { key: option.value, label: option.label, name: props.name ?? generated, value: option.value, disabled: Boolean(props.disabled || option.disabled), modelValue: current.value, "onUpdate:modelValue": () => commit(option.value) })));
  },
});

export const AxiomSwitchGroup = defineComponent({
  name: "AxiomSwitchGroup",
  props: { legend: { type: String, required: true }, options: { type: Array as PropType<readonly VueFormOption[]>, required: true }, modelValue: Array as PropType<readonly string[]>, defaultValue: { type: Array as PropType<readonly string[]>, default: () => [] }, disabled: Boolean, hint: String, error: String, className: String },
  emits: ["update:modelValue"],
  setup(props, { emit }) {
    const inner = ref<string[]>([...props.defaultValue]); const current = computed(() => props.modelValue !== undefined ? [...props.modelValue] : inner.value);
    const commit = (next: string[]) => { const ordered = props.options.filter((option) => next.includes(option.value)).map((option) => option.value); if (props.modelValue === undefined) inner.value = ordered; emit("update:modelValue", ordered); };
    return () => choiceSet(props, props.options.map((option) => h(AxiomSwitch, { key: option.value, label: option.label, disabled: Boolean(props.disabled || option.disabled), modelValue: current.value.includes(option.value), "onUpdate:modelValue": (checked: boolean) => commit(checked ? [...current.value, option.value] : current.value.filter((item) => item !== option.value)) })));
  },
});

export interface VueCascaderOption { value: string; label: string; disabled?: boolean; children?: readonly VueCascaderOption[]; }
/** 级联选择以受控值路径表示层级，列展开由路径推导，不保存业务节点对象。 */
export const AxiomCascader = defineComponent({
  name: "AxiomCascader",
  props: { label: { type: String, required: true }, options: { type: Array as PropType<readonly VueCascaderOption[]>, required: true }, modelValue: Array as PropType<readonly string[]>, defaultValue: { type: Array as PropType<readonly string[]>, default: () => [] }, placeholder: { type: String, default: "请选择" }, clearable: { type: Boolean, default: true }, disabled: Boolean, hint: String, error: String, className: String },
  emits: ["update:modelValue", "change"],
  setup(props, { emit }) {
    const inner = ref<string[]>([...props.defaultValue]); const current = computed(() => props.modelValue !== undefined ? [...props.modelValue] : inner.value);
    const commit = (next: string[], path: VueCascaderOption[]) => { if (props.modelValue === undefined) inner.value = next; emit("update:modelValue", next); emit("change", next, path); };
    return () => {
      const columns: (readonly VueCascaderOption[])[] = [props.options]; const selectedPath: VueCascaderOption[] = []; let level: readonly VueCascaderOption[] = props.options;
      for (const selectedValue of current.value) { const chosen = level.find((option) => option.value === selectedValue); if (!chosen) break; selectedPath.push(chosen); if (!chosen.children?.length) break; level = chosen.children; columns.push(chosen.children); }
      const choose = (index: number, value: string) => { const chosen = columns[index]?.find((option) => option.value === value); const prefix = selectedPath.slice(0, index); if (!chosen) { const next = prefix.map((option) => option.value); commit(next, prefix); return; } const path = [...prefix, chosen]; commit(path.map((option) => option.value), path); };
      return h("fieldset", { class: "ax-field ax-choice-group" }, [h("legend", { class: "ax-label" }, props.label), h("div", { class: cls("ax-cascader", props.className) }, [
        h("div", { class: "ax-cascader__columns" }, columns.map((column, index) => h(AxiomSelect, { key: index, class: "ax-cascader__column", "aria-label": props.label + " 第 " + (index + 1) + " 级", invalid: Boolean(props.error), modelValue: selectedPath[index]?.value ?? "", disabled: props.disabled, "onUpdate:modelValue": (value: string) => choose(index, value) }, () => [h("option", { value: "" }, index === 0 ? props.placeholder : "请选择下一级"), ...column.map((option) => h("option", { key: option.value, value: option.value, disabled: option.disabled }, option.label))]))),
        props.clearable && current.value.length && !props.disabled ? h(AxiomIconButton, { icon: "x", label: "清空" + props.label, size: "sm", variant: "ghost", onClick: () => commit([], []) }) : null,
      ]), props.hint ? h("span", { class: "ax-field__hint" }, props.hint) : null, props.error ? h("span", { class: "ax-field__error", role: "alert" }, props.error) : null]);
    };
  },
});

/** 文件拖放仅适配 FileUpload 的数组回调，实际传输由 consumer adapter 负责。 */
export const AxiomFileDropzone = defineComponent({
  name: "AxiomFileDropzone", inheritAttrs: false,
  props: { label: { type: String, default: "选择文件" }, description: { type: String, default: "点击选择或拖放到此处" }, accept: String, multiple: Boolean, disabled: Boolean, className: String, onFiles: { type: Function as PropType<(files: File[]) => void>, required: true } },
  setup(props, { attrs }) {
    return () => h(AxiomFileUpload, mergeProps(attrs, {
      title: props.label, description: props.description, accept: props.accept, multiple: props.multiple, disabled: props.disabled, class: cls("ax-file-dropzone", props.className),
      onFiles: (files: FileList) => { if (files?.length) props.onFiles(Array.from(files)); },
      onChange: (event: Event) => { const files = (event.target as HTMLInputElement).files; if (files?.length) props.onFiles(Array.from(files)); },
    }));
  },
});

export type VueUploadStatus = "queued" | "uploading" | "paused" | "success" | "error" | "cancelled";
export interface VueUploadItem { readonly id: string; readonly name: string; readonly size?: number; readonly progress?: number; readonly status: VueUploadStatus; readonly error?: string; }
const UPLOAD_LABELS: Record<VueUploadStatus, string> = { queued: "等待上传", uploading: "上传中", paused: "已暂停", success: "已完成", error: "上传失败", cancelled: "已取消" };
const bytes = (size?: number) => size === undefined ? "" : size < 1024 ? size + " B" : size < 1048576 ? (size / 1024).toFixed(1) + " KB" : (size / 1048576).toFixed(1) + " MB";

export const AxiomUploadProgress = defineComponent({
  name: "AxiomUploadProgress",
  props: { value: Number, label: { type: String, default: "上传进度" }, status: { type: String as PropType<VueUploadStatus>, default: "uploading" }, showValue: { type: Boolean, default: true } },
  setup(props) {
    return () => {
      const bounded = props.value === undefined || !Number.isFinite(props.value) ? undefined : Math.max(0, Math.min(100, props.value)); const indeterminate = bounded === undefined && (props.status === "queued" || props.status === "uploading");
      const value = props.status === "success" ? 100 : indeterminate ? undefined : bounded ?? 0; const displayed = props.status === "success" ? 100 : bounded;
      return h("div", { class: "ax-upload-progress", "data-status": props.status }, [
        h(AxiomProgress, { label: props.label, ...(value === undefined ? {} : { value }) }),
        props.showValue && displayed !== undefined ? h("span", { class: "ax-upload-progress__value" }, Math.round(displayed) + "%") : null,
        props.status === "error" || props.status === "cancelled" || props.status === "paused" ? h("span", { class: "ax-upload-progress__status", role: "status" }, UPLOAD_LABELS[props.status]) : null,
      ]);
    };
  },
});

/** 队列完全受控，只展示调用方提供的真实进度并发出操作意图。 */
export const AxiomUploadQueue = defineComponent({
  name: "AxiomUploadQueue",
  props: { items: { type: Array as PropType<readonly VueUploadItem[]>, required: true }, label: { type: String, default: "上传队列" }, className: String, emptyText: { type: String, default: "暂无上传任务" } },
  emits: ["cancel", "retry", "remove"],
  setup(props, { emit }) {
    const instance = getCurrentInstance(); const hasListener = (name: string) => Boolean(instance?.vnode.props?.[name]);
    return () => h("section", { class: cls("ax-upload-queue", props.className), "aria-label": props.label }, props.items.length ? h("ul", props.items.map((item) => h("li", { key: item.id, class: "ax-upload-queue__item", "data-status": item.status, "aria-busy": item.status === "uploading" || undefined }, [
      h(AxiomIcon, { name: item.status === "success" ? "circle-check" : item.status === "error" ? "alert-triangle" : "file", size: 18 }),
      h("div", { class: "ax-upload-queue__body" }, [
        h("div", { class: "ax-upload-queue__head" }, [h("strong", item.name), h("span", (bytes(item.size) ? bytes(item.size) + " · " : "") + UPLOAD_LABELS[item.status])]),
        h(AxiomUploadProgress, { status: item.status, label: item.name + " 上传进度", ...(item.progress === undefined ? {} : { value: item.progress }) }),
        item.error ? h("p", { role: item.status === "error" ? "alert" : undefined }, item.error) : null,
        h("div", { class: "ax-upload-queue__actions" }, [
          hasListener("onCancel") && (item.status === "uploading" || item.status === "queued" || item.status === "paused") ? h(AxiomButton, { size: "xs", variant: "ghost", onClick: () => emit("cancel", item.id, item) }, () => "取消") : null,
          hasListener("onRetry") && (item.status === "error" || item.status === "cancelled") ? h(AxiomButton, { size: "xs", variant: "ghost", onClick: () => emit("retry", item.id, item) }, () => "重试") : null,
          hasListener("onRemove") ? h(AxiomButton, { size: "xs", variant: "ghost", onClick: () => emit("remove", item.id, item) }, () => "移除") : null,
        ]),
      ]),
    ]))) : h("div", { class: "ax-upload-queue__empty", role: "status" }, props.emptyText));
  },
});

/** 上传组合只组合 Dropzone 与受控 Queue，不创建网络请求或后台任务。 */
export const AxiomUpload = defineComponent({
  name: "AxiomUpload",
  props: { items: { type: Array as PropType<readonly VueUploadItem[]>, required: true }, label: { type: String, default: "选择文件" }, description: { type: String, default: "点击选择或拖放到此处" }, accept: String, multiple: Boolean, disabled: Boolean, queueLabel: String, className: String },
  emits: ["files", "cancel", "retry", "remove"],
  setup(props, { emit }) {
    return () => h("div", { class: cls("ax-upload", props.className) }, [
      h(AxiomFileDropzone, { label: props.label, description: props.description, ...(props.accept === undefined ? {} : { accept: props.accept }), multiple: Boolean(props.multiple), disabled: Boolean(props.disabled), onFiles: (files: File[]) => emit("files", files) }),
      h(AxiomUploadQueue, { items: props.items, ...(props.queueLabel === undefined ? {} : { label: props.queueLabel }), onCancel: (id: string, item: VueUploadItem) => emit("cancel", id, item), onRetry: (id: string, item: VueUploadItem) => emit("retry", id, item), onRemove: (id: string, item: VueUploadItem) => emit("remove", id, item) }),
    ]);
  },
});
