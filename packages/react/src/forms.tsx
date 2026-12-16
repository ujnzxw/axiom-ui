/**
 * @file forms.tsx
 * @author zhaoxiaowei
 * @date 2026/12/15
 * @responsibility Supply accessible native form controls with consistent Axiom contracts.
 */
import { forwardRef, useId, useState, type DragEvent, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes, type TextareaHTMLAttributes } from "react";
import { Icon } from "./basics.js";
import { cx, type ControlSize } from "./utils.js";

export interface FieldProps { label: ReactNode; hint?: ReactNode; error?: ReactNode; htmlFor?: string; required?: boolean; children?: ReactNode; className?: string; }
export function Field({ label, hint, error, htmlFor, required, children, className }: FieldProps) {
  return <div className={cx("ax-field", className)}><label className="ax-label" htmlFor={htmlFor}>{label}{required ? <span aria-hidden="true"> *</span> : null}</label>{children}{hint ? <span className="ax-field__hint">{hint}</span> : null}{error ? <span className="ax-field__error" role="alert">{error}</span> : null}</div>;
}

export interface InputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "size" | "prefix"> { unstyled?:boolean; htmlPrefix?:string; htmlSize?:number; size?: ControlSize; prefix?: ReactNode; suffix?: ReactNode; invalid?: boolean; }
export const Input = forwardRef<HTMLInputElement, InputProps>(function Input({ unstyled,htmlPrefix,htmlSize,size = "md", prefix, suffix, invalid, className, ...props }, ref) {
  const input = <input ref={ref} prefix={htmlPrefix} size={htmlSize} className={unstyled ? className : cx("ax-input", size !== "md" && `ax-input--${size}`, className)} aria-invalid={invalid || undefined} {...props} />;
  return prefix || suffix ? <div className={unstyled ? undefined : "ax-input-group"}>{prefix ? <span className={unstyled ? undefined : "ax-input-group__prefix"}>{prefix}</span> : null}{input}{suffix ? <span className={unstyled ? undefined : "ax-input-group__suffix"}>{suffix}</span> : null}</div> : input;
});

export const SearchInput = forwardRef<HTMLInputElement, InputProps>(function SearchInput({ placeholder = "搜索", ...props }, ref) {
  return <Input ref={ref} type="search" prefix={<Icon name="search" size={16} />} placeholder={placeholder} {...props} />;
});

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaHTMLAttributes<HTMLTextAreaElement> & { unstyled?:boolean; invalid?: boolean }>(function Textarea({ unstyled,className, invalid, ...props }, ref) {
  return <textarea ref={ref} className={unstyled ? className : cx("ax-textarea", className)} aria-invalid={invalid || undefined} {...props} />;
});

export const Select = forwardRef<HTMLSelectElement, SelectHTMLAttributes<HTMLSelectElement> & { invalid?: boolean; unstyled?: boolean }>(function Select({ className, invalid, unstyled, ...props }, ref) {
  return <select ref={ref} className={unstyled ? className : cx("ax-select", className)} aria-invalid={invalid || undefined} {...props} />;
});

export const Checkbox = forwardRef<HTMLInputElement, InputHTMLAttributes<HTMLInputElement> & { unstyled?: boolean }>(function Checkbox({ className, children, unstyled, ...props }, ref) { return <label className={unstyled ? className : cx("ax-check", className)}><input ref={ref} type="checkbox" {...props} /><span>{children}</span></label>; });
export const Radio = forwardRef<HTMLInputElement, InputHTMLAttributes<HTMLInputElement> & { unstyled?: boolean }>(function Radio({ className, children, unstyled, ...props }, ref) { return <label className={unstyled ? className : cx("ax-check", className)}><input ref={ref} type="radio" {...props} /><span>{children}</span></label>; });

export interface SwitchProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "type"> { label: ReactNode; unstyled?: boolean; trackClassName?: string; }
export const Switch = forwardRef<HTMLInputElement, SwitchProps>(function Switch({ label, className, unstyled, trackClassName, ...props }, ref) { return <label className={unstyled ? className : cx("ax-switch", className)}><input ref={ref} type="checkbox" role="switch" {...props} /><span className={unstyled ? trackClassName : cx("ax-switch__track", trackClassName)} aria-hidden="true" /><span>{label}</span></label>; });
export function Slider(props: InputHTMLAttributes<HTMLInputElement>) { return <input type="range" className="ax-slider" {...props} />; }

export interface FileUploadProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "title"> { title?: ReactNode; description?: ReactNode; onFiles?: (files: FileList) => void; }
export function FileUpload({ title = "选择文件", description = "或拖放文件到此处", className, id, disabled, onFiles, ...props }: FileUploadProps) {
  const generated = useId(); const inputId = id ?? generated; const [dragging, setDragging] = useState(false);
  const drop = (event: DragEvent<HTMLLabelElement>) => { event.preventDefault(); setDragging(false); if (!disabled && event.dataTransfer.files.length) onFiles?.(event.dataTransfer.files); };
  return <label htmlFor={inputId} className={cx("ax-file-upload", dragging && "ax-file-upload--dragging", className)} data-dragging={dragging || undefined} onDragEnter={(event) => { event.preventDefault(); if (!disabled) setDragging(true); }} onDragOver={(event) => event.preventDefault()} onDragLeave={(event) => { if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setDragging(false); }} onDrop={drop}><input id={inputId} type="file" className="ax-sr-only" disabled={disabled} {...props} /><strong>{title}</strong><span>{description}</span></label>;
}
