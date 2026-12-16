/**
 * @file combobox.tsx
 * @author zhaoxiaowei
 * @date 2026/12/16
 * @responsibility 提供可输入筛选、键盘选择并暴露标准 ARIA 关系的 React 组合框。
 */
import { useEffect, useId, useMemo, useRef, useState, type KeyboardEvent } from "react";
import { Icon } from "./basics.js";
import { cx } from "./utils.js";

/** 选项值必须稳定；标签用于筛选和选中后的输入回显。 */
export interface ComboboxOption { value: string; label: string; disabled?: boolean; description?: string; }
export interface ComboboxProps {
  options: readonly ComboboxOption[];
  label: string;
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  placeholder?: string;
  emptyText?: string;
  name?: string;
  disabled?: boolean;
  className?: string;
  id?: string;
}

/** 仅渲染传入选项，过滤不改变其顺序；当前项被禁用时不会触发选择。 */
export function Combobox({ options, label, value, defaultValue = "", onValueChange, placeholder = "输入或选择", emptyText = "没有匹配项", name, disabled, className, id }: ComboboxProps) {
  const generated = useId(); const inputId = id ?? `${generated}-input`; const listId = `${generated}-list`;
  const root = useRef<HTMLDivElement>(null);
  const [selected, setSelected] = useState(value ?? defaultValue);
  const selectedLabel = () => options.find((item) => item.value === selected)?.label ?? "";
  const [query, setQuery] = useState(selectedLabel);
  const [open, setOpen] = useState(false);
  const filtered = useMemo(() => { const needle = query.trim().toLowerCase(); return options.filter((item) => !needle || query === selectedLabel() || `${item.label} ${item.value}`.toLowerCase().includes(needle)); }, [options, query, selected]);
  const [active, setActive] = useState(0);
  useEffect(() => { if (value !== undefined) setSelected(value); }, [value]);
  useEffect(() => { setQuery(options.find((item) => item.value === selected)?.label ?? ""); }, [selected]);
  useEffect(() => { if (!open) setQuery(options.find((item) => item.value === selected)?.label ?? ""); }, [options]);
  useEffect(() => { setActive((index) => Math.min(index, Math.max(0, filtered.length - 1))); }, [filtered.length]);
  const choose = (option: ComboboxOption | undefined) => { if (!option || option.disabled) return; setSelected(option.value); setQuery(option.label); setOpen(false); if (option.value !== selected) onValueChange?.(option.value); };
  const move = (direction: 1 | -1 | "first" | "last") => {
    if (!filtered.length) return;
    if (direction === "first" || direction === "last") {
      const step = direction === "first" ? 1 : -1; let next = direction === "first" ? 0 : filtered.length - 1;
      for (let attempts = 0; attempts < filtered.length && filtered[next]?.disabled; attempts += 1) next = (next + step + filtered.length) % filtered.length;
      if (!filtered[next]?.disabled) setActive(next); return;
    }
    let next = active;
    for (let attempts = 0; attempts < filtered.length; attempts += 1) { next = (next + direction + filtered.length) % filtered.length; if (!filtered[next]?.disabled) { setActive(next); return; } }
  };
  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "ArrowDown" || event.key === "ArrowUp") { event.preventDefault(); if (!open) { setOpen(true); return; } move(event.key === "ArrowDown" ? 1 : -1); }
    else if (event.key === "Home" && open) { event.preventDefault(); move("first"); }
    else if (event.key === "End" && open) { event.preventDefault(); move("last"); }
    else if (event.key === "Enter" && open) { event.preventDefault(); choose(filtered[active]); }
    else if (event.key === "Escape" && open) { event.preventDefault(); setOpen(false); setQuery(selectedLabel()); }
    else if (event.key === "Tab") setOpen(false);
  };
  const current = filtered[active]; const activeId = open && current ? `${generated}-option-${options.indexOf(current)}` : undefined;
  return <div ref={root} className={cx("ax-combobox", className)} onBlur={(event) => { if (!event.currentTarget.contains(event.relatedTarget as Node | null)) { setOpen(false); setQuery(selectedLabel()); } }}>
    <label className="ax-label" htmlFor={inputId}>{label}</label>
    <div className="ax-combobox__control">
      <input id={inputId} name={name} className="ax-input ax-combobox__input" role="combobox" aria-expanded={open} aria-controls={listId} aria-autocomplete="list" aria-activedescendant={activeId} autoComplete="off" value={query} placeholder={placeholder} disabled={disabled} onFocus={() => setOpen(true)} onClick={() => setOpen(true)} onKeyDown={onKeyDown} onChange={(event) => { const next = event.target.value; setQuery(next); setOpen(true); setActive(0); if (next === "" && selected !== "") { setSelected(""); onValueChange?.(""); } }} />
      <Icon name="chevron-down" size={16} />
    </div>
    {open ? <div id={listId} role="listbox" aria-label={label} className="ax-popover ax-combobox__list">{filtered.length ? filtered.map((option) => { const index = options.indexOf(option); const disabledOption = option.disabled ?? false; return <button key={option.value} id={`${generated}-option-${index}`} type="button" role="option" tabIndex={-1} aria-selected={option.value === selected} aria-disabled={disabledOption || undefined} disabled={disabledOption} data-active={filtered[active] === option || undefined} className="ax-combobox__option" onMouseDown={(event) => event.preventDefault()} onMouseEnter={() => { const next = filtered.indexOf(option); if (!disabledOption) setActive(next); }} onClick={() => choose(option)}><span>{option.label}</span>{option.description ? <small>{option.description}</small> : null}</button>; }) : <div className="ax-combobox__empty" role="status">{emptyText}</div>}</div> : null}
  </div>;
}
