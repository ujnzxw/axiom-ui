/**
 * @file advanced-forms.tsx
 * @author zhaoxiaowei
 * @date 2026/12/16
 * @responsibility 提供数值、日期时间、多选、级联、选择组和受控上传队列等高级表单原语。
 */
import { useEffect, useId, useRef, useState, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes } from "react";
import { Button, Icon, IconButton, Progress } from "./basics.js";
import { Combobox, type ComboboxOption } from "./combobox.js";
import { Checkbox, Field, FileUpload, Input, Radio, Select, Switch } from "./forms.js";
import { cx } from "./utils.js";

export interface FormOption extends ComboboxOption { readonly value: string; readonly label: string; }

export interface NumberInputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "value" | "defaultValue" | "onChange" | "size" | "type" | "min" | "max" | "step"> {
  label: string; hint?: ReactNode; error?: ReactNode; value?: number | null; defaultValue?: number | null; onChange?: (value: number | null) => void; min?: number; max?: number; step?: number; precision?: number; invalid?: boolean; name?: string; id?: string;
}

function NumberControl({
  label, hint, error, value, defaultValue = null, onChange, min, max, step = 1, precision, controls = false, invalid = false, disabled = false, readOnly = false, id, className, name, onBlur, onKeyDown, ...props
}: NumberInputProps & { controls?: boolean }) {
  const generated = useId(); const inputId = id ?? generated;
  const [inner, setInner] = useState<number | null>(defaultValue); const current = value !== undefined ? value : inner;
  const tidy = (next: number) => {
    const rounded = precision === undefined ? next : Number(next.toFixed(Math.max(0, precision)));
    return Math.min(max ?? Infinity, Math.max(min ?? -Infinity, rounded));
  };
  const commit = (next: number | null, clamp = true) => {
    const normalized = next === null || !Number.isFinite(next) ? null : clamp ? tidy(next) : next;
    if (value === undefined) setInner(normalized); onChange?.(normalized);
  };
  const stepBy = (direction: 1 | -1) => { if (disabled || readOnly) return; commit((current ?? min ?? 0) + direction * step); };
  const atMin = current !== null && min !== undefined && current <= min; const atMax = current !== null && max !== undefined && current >= max;
  return (
    <Field label={label} hint={hint} error={error} htmlFor={inputId}>
      <div className={cx("ax-number-input", controls && "ax-number-input--stepper", className)} data-disabled={disabled || undefined}>
        {controls ? <IconButton icon="minus" label={"减少" + label} size="sm" variant="ghost" disabled={disabled || readOnly || atMin} onClick={() => stepBy(-1)} /> : null}
        <Input id={inputId} name={name} type="number" inputMode="decimal" className="ax-number-input__field" value={current === null ? "" : String(current)} min={min} max={max} step={step} disabled={disabled} readOnly={readOnly} invalid={invalid} onChange={(event) => { const raw = event.target.value; if (raw === "") { commit(null); return; } const next = Number(raw); if (Number.isFinite(next)) commit(next, false); }} onKeyDown={(event) => { if (event.key === "ArrowUp") { event.preventDefault(); stepBy(1); } else if (event.key === "ArrowDown") { event.preventDefault(); stepBy(-1); } onKeyDown?.(event); }} onBlur={(event) => { if (current !== null) commit(current); onBlur?.(event); }} {...props} />
        {controls ? <IconButton icon="plus" label={"增加" + label} size="sm" variant="ghost" disabled={disabled || readOnly || atMax} onClick={() => stepBy(1)} /> : null}
      </div>
    </Field>
  );
}

/** 原生数值输入，支持边界、步进、精度与键盘上下键；数值由调用方业务校验。 */
export function NumberInput(props: NumberInputProps) { return <NumberControl {...props} />; }
/** 数值步进变体：复用同一输入和边界契约，在两侧提供可访问的增减按钮。 */
export function NumberStepper(props: NumberInputProps) { return <NumberControl {...props} controls />; }

export interface TemporalInputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "type" | "value" | "defaultValue" | "onChange" | "size"> { label: string; hint?: ReactNode; error?: ReactNode; value?: string; defaultValue?: string; onChange?: (value: string) => void; clearable?: boolean; invalid?: boolean; }

function TemporalControl({ type, label, hint, error, value, defaultValue = "", onChange, clearable = true, invalid = false, id, className, disabled, ...props }: TemporalInputProps & { type: "date" | "time" | "datetime-local" }) {
  const generated = useId(); const inputId = id ?? generated; const [inner, setInner] = useState(defaultValue); const current = value !== undefined ? value : inner;
  const commit = (next: string) => { if (value === undefined) setInner(next); onChange?.(next); };
  return (
    <Field label={label} hint={hint} error={error} htmlFor={inputId}>
      <div className={cx("ax-temporal-input", className)}>
        <Input id={inputId} type={type} value={current} disabled={disabled} invalid={invalid || Boolean(error)} onChange={(event) => commit(event.target.value)} {...props} />
        {clearable && current && !disabled && !props.readOnly ? <IconButton icon="x" label={"清空" + label} size="sm" variant="ghost" onClick={() => commit("")} /> : null}
      </div>
    </Field>
  );
}

/** 日期值保持原生 YYYY-MM-DD；日历外观与本地化由浏览器及宿主样式决定。 */
export function DatePicker(props: TemporalInputProps) { return <TemporalControl {...props} type="date" />; }
export function TimePicker(props: TemporalInputProps) { return <TemporalControl {...props} type="time" />; }
export function DateTimePicker(props: TemporalInputProps) { return <TemporalControl {...props} type="datetime-local" />; }

export interface SearchableSelectProps { options: readonly FormOption[]; label: string; value?: string; defaultValue?: string; onChange?: (value: string) => void; placeholder?: string; emptyText?: string; clearable?: boolean; disabled?: boolean; className?: string; name?: string; id?: string; }
const EMPTY_OPTIONS: readonly ComboboxOption[] = [];

/** 搜索选择复用 Combobox 的过滤、ARIA 与键盘契约，附加可清空入口。 */
export function SearchableSelect({ options, label, value, defaultValue = "", onChange, clearable = false, disabled, className, ...props }: SearchableSelectProps) {
  const [inner, setInner] = useState(defaultValue); const current = value !== undefined ? value : inner;
  const commit = (next: string) => { if (value === undefined) setInner(next); onChange?.(next); };
  return <div className={cx("ax-searchable-select", className)}><Combobox {...props} options={options ?? EMPTY_OPTIONS} label={label} value={current} onValueChange={commit} disabled={disabled ?? false} />{clearable && current && !disabled ? <IconButton icon="x" label={"清空" + label} size="xs" variant="ghost" onClick={() => commit("")} /> : null}</div>;
}

export interface ClearableSelectProps extends Omit<SelectHTMLAttributes<HTMLSelectElement>, "multiple" | "value" | "defaultValue" | "onChange" | "size" | "children"> { label: string; options: readonly FormOption[]; value?: string; defaultValue?: string; onChange?: (value: string) => void; placeholder?: string; clearable?: boolean; hint?: ReactNode; error?: ReactNode; invalid?: boolean; }
/** 受控/非受控原生单选下拉，显式清空会回传空字符串。 */
export function ClearableSelect({ label, options, value, defaultValue = "", onChange, placeholder = "请选择", clearable = true, hint, error, invalid = false, id, className, disabled, ...props }: ClearableSelectProps) {
  const generated = useId(); const inputId = id ?? generated; const [inner, setInner] = useState(defaultValue); const current = value !== undefined ? value : inner;
  const commit = (next: string) => { if (value === undefined) setInner(next); onChange?.(next); };
  return <Field label={label} hint={hint} error={error} htmlFor={inputId}><div className={cx("ax-clearable-select", className)}><Select id={inputId} value={current} disabled={disabled} invalid={invalid || Boolean(error)} onChange={(event) => commit(event.target.value)} {...props}><option value="">{placeholder}</option>{options.map((option) => <option key={option.value} value={option.value} disabled={option.disabled}>{option.label}</option>)}</Select>{clearable && current && !disabled ? <IconButton icon="x" label={"清空" + label} size="sm" variant="ghost" onClick={() => commit("")} /> : null}</div></Field>;
}

export interface MultiSelectProps { options: readonly FormOption[]; label: string; value?: readonly string[]; defaultValue?: readonly string[]; onChange?: (value: string[]) => void; placeholder?: string; clearable?: boolean; disabled?: boolean; invalid?: boolean; hint?: ReactNode; error?: ReactNode; className?: string; }
/** 多选列表保持调用方选项顺序，支持键盘空格切换、Escape 关闭及已选标签移除。 */
export function MultiSelect({ options, label, value, defaultValue = [], onChange, placeholder = "请选择", clearable = true, disabled = false, invalid = false, hint, error, className }: MultiSelectProps) {
  const id = useId(); const listId = id + "-list"; const root = useRef<HTMLDivElement>(null); const trigger = useRef<HTMLButtonElement>(null); const focusFirst = useRef(false); const [inner, setInner] = useState<string[]>(() => [...defaultValue]); const current = value !== undefined ? [...value] : inner; const [open, setOpen] = useState(false);
  const selected = options.filter((option) => current.includes(option.value));
  const commit = (next: string[]) => { const ordered = options.filter((option) => next.includes(option.value)).map((option) => option.value); if (value === undefined) setInner(ordered); onChange?.(ordered); };
  const toggle = (selectedValue: string) => commit(current.includes(selectedValue) ? current.filter((item) => item !== selectedValue) : [...current, selectedValue]);
  useEffect(() => { if (!open) return; const close = (event: MouseEvent) => { if (event.target && !root.current?.contains(event.target as Node)) setOpen(false); }; document.addEventListener("mousedown", close); return () => document.removeEventListener("mousedown", close); }, [open]);
  useEffect(() => { if (!open || !focusFirst.current) return; focusFirst.current = false; root.current?.querySelector<HTMLInputElement>(".ax-multi-select__option input:not(:disabled)")?.focus(); }, [open]);
  return (
    <Field label={label} hint={hint} error={error} htmlFor={id + "-trigger"}>
      <div ref={root} className={cx("ax-multi-select", className)} onKeyDown={(event) => { if (event.key === "Escape" && open) { event.preventDefault(); setOpen(false); trigger.current?.focus(); } }}>
        <div className="ax-multi-select__control">
          <button ref={trigger} id={id + "-trigger"} type="button" className="ax-input ax-multi-select__trigger" aria-expanded={open} aria-controls={open ? listId : undefined} aria-invalid={invalid || Boolean(error) || undefined} disabled={disabled} onClick={() => setOpen(!open)} onKeyDown={(event) => { if (event.key === "ArrowDown" && !disabled) { event.preventDefault(); if (open) root.current?.querySelector<HTMLInputElement>(".ax-multi-select__option input:not(:disabled)")?.focus(); else { focusFirst.current = true; setOpen(true); } } }}><span className={selected.length ? undefined : "ax-text-muted"}>{selected.length ? selected.map((option) => option.label).join("、") : placeholder}</span><Icon name="chevron-down" size={16} /></button>
          {clearable && current.length && !disabled ? <IconButton icon="x" label={"清空" + label} size="sm" variant="ghost" onClick={() => commit([])} /> : null}
        </div>
        {selected.length ? <div className="ax-multi-select__selected" role="group" aria-label={"已选" + label}>{selected.map((option) => <span key={option.value} className="ax-badge ax-badge--neutral">{option.label}<button type="button" aria-label={"移除 " + option.label} disabled={disabled} onClick={() => toggle(option.value)}><Icon name="x" size={12} /></button></span>)}</div> : null}
        {open ? <div id={listId} role="group" aria-label={label} className="ax-popover ax-multi-select__list">{options.length ? options.map((option) => <label key={option.value} className="ax-multi-select__option" data-disabled={option.disabled || undefined}><input type="checkbox" checked={current.includes(option.value)} disabled={option.disabled || disabled} onChange={() => toggle(option.value)} /><span><strong>{option.label}</strong>{option.description ? <small>{option.description}</small> : null}</span></label>) : <div role="status" className="ax-multi-select__empty">没有可用选项</div>}</div> : null}
      </div>
    </Field>
  );
}

function ChoiceSet({ legend, hint, error, className, children }: { legend: string; hint?: ReactNode; error?: ReactNode; className?: string | undefined; children: ReactNode }) {
  return <fieldset className={cx("ax-choice-group", className)}>{legend ? <legend className="ax-label">{legend}</legend> : null}{children}{hint ? <span className="ax-field__hint">{hint}</span> : null}{error ? <span className="ax-field__error" role="alert">{error}</span> : null}</fieldset>;
}

export interface CheckboxGroupProps { legend: string; options: readonly FormOption[]; value?: readonly string[]; defaultValue?: readonly string[]; onChange?: (value: string[]) => void; disabled?: boolean; hint?: ReactNode; error?: ReactNode; className?: string; }
/** 多选组的受控值为值数组，顺序跟随 options。 */
export function CheckboxGroup({ legend, options, value, defaultValue = [], onChange, disabled = false, hint, error, className }: CheckboxGroupProps) {
  const name = useId(); const [inner, setInner] = useState<string[]>(() => [...defaultValue]); const current = value !== undefined ? [...value] : inner;
  const commit = (next: string[]) => { const ordered = options.filter((option) => next.includes(option.value)).map((option) => option.value); if (value === undefined) setInner(ordered); onChange?.(ordered); };
  return <ChoiceSet legend={legend} hint={hint} error={error} className={className}>{options.map((option) => <Checkbox key={option.value} name={name} value={option.value} checked={current.includes(option.value)} disabled={disabled || option.disabled} onChange={(event) => commit(event.target.checked ? [...current, option.value] : current.filter((item) => item !== option.value))}>{option.label}</Checkbox>)}</ChoiceSet>;
}

export interface RadioGroupProps { legend: string; options: readonly FormOption[]; value?: string; defaultValue?: string; onChange?: (value: string) => void; disabled?: boolean; hint?: ReactNode; error?: ReactNode; className?: string; name?: string; }
export function RadioGroup({ legend, options, value, defaultValue = "", onChange, disabled = false, hint, error, className, name }: RadioGroupProps) {
  const generated = useId(); const [inner, setInner] = useState(defaultValue); const current = value !== undefined ? value : inner;
  const commit = (next: string) => { if (value === undefined) setInner(next); onChange?.(next); };
  return <ChoiceSet legend={legend} hint={hint} error={error} className={className}>{options.map((option) => <Radio key={option.value} name={name ?? generated} value={option.value} checked={current === option.value} disabled={disabled || option.disabled} onChange={() => commit(option.value)}>{option.label}</Radio>)}</ChoiceSet>;
}

export interface SwitchGroupProps { legend: string; options: readonly FormOption[]; value?: readonly string[]; defaultValue?: readonly string[]; onChange?: (value: string[]) => void; disabled?: boolean; hint?: ReactNode; error?: ReactNode; className?: string; }
export function SwitchGroup({ legend, options, value, defaultValue = [], onChange, disabled = false, hint, error, className }: SwitchGroupProps) {
  const [inner, setInner] = useState<string[]>(() => [...defaultValue]); const current = value !== undefined ? [...value] : inner;
  const commit = (next: string[]) => { const ordered = options.filter((option) => next.includes(option.value)).map((option) => option.value); if (value === undefined) setInner(ordered); onChange?.(ordered); };
  return <ChoiceSet legend={legend} hint={hint} error={error} className={className}>{options.map((option) => <Switch key={option.value} label={option.label} checked={current.includes(option.value)} disabled={disabled || option.disabled} onChange={(event) => commit(event.target.checked ? [...current, option.value] : current.filter((item) => item !== option.value))} />)}</ChoiceSet>;
}

export interface CascaderOption { readonly value: string; readonly label: string; readonly disabled?: boolean; readonly children?: readonly CascaderOption[]; }
export interface CascaderProps { label: string; options: readonly CascaderOption[]; value?: readonly string[]; defaultValue?: readonly string[]; onChange?: (value: string[], path: CascaderOption[]) => void; placeholder?: string; clearable?: boolean; disabled?: boolean; hint?: ReactNode; error?: ReactNode; className?: string; }
/** 逐级原生下拉选择路径；关闭上层后下层自动失效，不把业务数据层级编码进组件。 */
export function Cascader({ label, options, value, defaultValue = [], onChange, placeholder = "请选择", clearable = true, disabled = false, hint, error, className }: CascaderProps) {
  const [inner, setInner] = useState<string[]>(() => [...defaultValue]); const current = value !== undefined ? [...value] : inner;
  const columns: (readonly CascaderOption[])[] = [options]; const selectedPath: CascaderOption[] = []; let levelOptions: readonly CascaderOption[] = options;
  for (const selectedValue of current) { const chosen = levelOptions.find((option) => option.value === selectedValue); if (!chosen) break; selectedPath.push(chosen); if (!chosen.children?.length) break; levelOptions = chosen.children; columns.push(chosen.children); }
  const commit = (next: string[], path: CascaderOption[]) => { if (value === undefined) setInner(next); onChange?.(next, path); };
  const choose = (level: number, nextValue: string) => { const chosen = columns[level]?.find((option) => option.value === nextValue); const prefix = selectedPath.slice(0, level); if (!chosen) { commit(prefix.map((option) => option.value), prefix); return; } const path = [...prefix, chosen]; commit(path.map((option) => option.value), path); };
  return (
    <fieldset className="ax-field ax-choice-group">
      <legend className="ax-label">{label}</legend>
      <div className={cx("ax-cascader", className)}>
        <div className="ax-cascader__columns">{columns.map((column, index) => <Select key={index} className="ax-cascader__column" aria-label={label + " 第 " + (index + 1) + " 级"} aria-invalid={Boolean(error) || undefined} value={selectedPath[index]?.value ?? ""} disabled={disabled} onChange={(event) => choose(index, event.target.value)}><option value="">{index === 0 ? placeholder : "请选择下一级"}</option>{column.map((option) => <option key={option.value} value={option.value} disabled={option.disabled}>{option.label}</option>)}</Select>)}</div>
        {clearable && current.length && !disabled ? <IconButton icon="x" label={"清空" + label} size="sm" variant="ghost" onClick={() => commit([], [])} /> : null}
      </div>
      {hint ? <span className="ax-field__hint">{hint}</span> : null}
      {error ? <span className="ax-field__error" role="alert">{error}</span> : null}
    </fieldset>
  );
}

export interface FileDropzoneProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "type" | "title" | "onChange"> { label?: ReactNode; description?: ReactNode; onFiles: (files: File[]) => void; }
/** 文件拖放只是 Axiom FileUpload 的数组回调适配，不执行传输。 */
export function FileDropzone({ label = "选择文件", description = "点击选择或拖放到此处", onFiles, className, ...props }: FileDropzoneProps) {
  return <FileUpload title={label} description={description} className={cx("ax-file-dropzone", className)} onFiles={(list) => onFiles(Array.from(list))} onChange={(event) => { const files = event.target.files; if (files?.length) onFiles(Array.from(files)); }} {...props} />;
}

export type UploadStatus = "queued" | "uploading" | "paused" | "success" | "error" | "cancelled";
export interface UploadItem { readonly id: string; readonly name: string; readonly size?: number; readonly progress?: number; readonly status: UploadStatus; readonly error?: string; }
const UPLOAD_STATUS_LABEL: Record<UploadStatus, string> = { queued: "等待上传", uploading: "上传中", paused: "已暂停", success: "已完成", error: "上传失败", cancelled: "已取消" };
function formatBytes(size: number | undefined) { if (size === undefined) return ""; if (size < 1024) return size + " B"; if (size < 1024 * 1024) return (size / 1024).toFixed(1) + " KB"; return (size / 1024 / 1024).toFixed(1) + " MB"; }

export function UploadProgress({ value, label = "上传进度", status = "uploading", showValue = true }: { value?: number; label?: string; status?: UploadStatus; showValue?: boolean }) {
  const bounded = value === undefined || !Number.isFinite(value) ? undefined : Math.max(0, Math.min(100, value)); const indeterminate = bounded === undefined && (status === "queued" || status === "uploading"); const progress = status === "success" ? 100 : indeterminate ? undefined : bounded ?? 0; const displayed = status === "success" ? 100 : bounded;
  return <div className="ax-upload-progress" data-status={status}><Progress {...(progress === undefined ? {} : { value: progress })} label={label} />{showValue && displayed !== undefined ? <span className="ax-upload-progress__value">{Math.round(displayed)}%</span> : null}{status === "error" || status === "cancelled" || status === "paused" ? <span className="ax-upload-progress__status" role="status">{UPLOAD_STATUS_LABEL[status]}</span> : null}</div>;
}

export interface UploadQueueProps { items: readonly UploadItem[]; onCancel?: (id: string, item: UploadItem) => void; onRetry?: (id: string, item: UploadItem) => void; onRemove?: (id: string, item: UploadItem) => void; label?: string; className?: string; emptyText?: string; }
/** 队列完全受控；组件只呈现外部传输状态并发出取消、重试或移除意图。 */
export function UploadQueue({ items, onCancel, onRetry, onRemove, label = "上传队列", className, emptyText = "暂无上传任务" }: UploadQueueProps) {
  return <section className={cx("ax-upload-queue", className)} aria-label={label}>{items.length ? <ul>{items.map((item) => { const size = formatBytes(item.size); return <li key={item.id} className="ax-upload-queue__item" data-status={item.status} aria-busy={item.status === "uploading" || undefined}><Icon name={item.status === "success" ? "circle-check" : item.status === "error" ? "alert-triangle" : "file"} size={18} /><div className="ax-upload-queue__body"><div className="ax-upload-queue__head"><strong>{item.name}</strong><span>{size ? size + " · " : ""}{UPLOAD_STATUS_LABEL[item.status]}</span></div><UploadProgress {...(item.progress === undefined ? {} : { value: item.progress })} status={item.status} label={item.name + " 上传进度"} />{item.error ? <p role={item.status === "error" ? "alert" : undefined}>{item.error}</p> : null}<div className="ax-upload-queue__actions">{onCancel && (item.status === "uploading" || item.status === "queued" || item.status === "paused") ? <Button size="xs" variant="ghost" onClick={() => onCancel(item.id, item)}>取消</Button> : null}{onRetry && (item.status === "error" || item.status === "cancelled") ? <Button size="xs" variant="ghost" onClick={() => onRetry(item.id, item)}>重试</Button> : null}{onRemove ? <Button size="xs" variant="ghost" onClick={() => onRemove(item.id, item)}>移除</Button> : null}</div></div></li>; })}</ul> : <div className="ax-upload-queue__empty" role="status">{emptyText}</div>}</section>;
}

export interface UploadProps extends Omit<FileDropzoneProps, "onFiles"> { onFiles: (files: File[]) => void; items: readonly UploadItem[]; onCancel?: UploadQueueProps["onCancel"]; onRetry?: UploadQueueProps["onRetry"]; onRemove?: UploadQueueProps["onRemove"]; queueLabel?: string; className?: string; }
/** 上传组合只连接文件选择与受控队列；实际文件传输、鉴权和重试由 consumer adapter 实现。 */
export function Upload({ onFiles, items, onCancel, onRetry, onRemove, queueLabel, className, ...dropzone }: UploadProps) {
  return <div className={cx("ax-upload", className)}><FileDropzone {...dropzone} onFiles={onFiles} /><UploadQueue items={items} {...(onCancel === undefined ? {} : { onCancel })} {...(onRetry === undefined ? {} : { onRetry })} {...(onRemove === undefined ? {} : { onRemove })} {...(queueLabel === undefined ? {} : { label: queueLabel })} /></div>;
}
