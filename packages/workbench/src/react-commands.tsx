/**
 * @file react-commands.tsx
 * @author zhaoxiaowei
 * @date 2026/12/16
 * @responsibility Provide React command registry, scoped shortcuts, recording and conflict presentation.
 */
import { createContext, useContext, useEffect, useRef, useState, type HTMLAttributes, type KeyboardEvent as ReactKeyboardEvent, type ReactNode } from "react";
import { Button, CommandPalette as AxiomCommandPalette, Icon } from "@ujnzxw/axiom-react";
import { createCommandRegistry, detectPlatform, findShortcutConflicts, formatShortcut, isEditableTarget, matchesCommandScope, matchesShortcut, shortcutFromKeyboard, type CommandDefinition, type CommandRegistryStore, type ShortcutConflict as ConflictRecord, type ShortcutSpec } from "./core.js";

const RegistryContext = createContext<CommandRegistryStore | null>(null);
const ScopeContext = createContext("global");
const cx = (...parts: Array<string | false | undefined>) => parts.filter(Boolean).join(" ");

/** Read the nearest command registry or create a local fallback for isolated stories. */
export function useCommandRegistry(): CommandRegistryStore {
  const existing = useContext(RegistryContext);
  const fallback = useRef<CommandRegistryStore | null>(null);
  fallback.current ??= createCommandRegistry();
  return existing ?? fallback.current;
}

export function CommandRegistry({ registry, commands, children }: { registry?: CommandRegistryStore; commands?: readonly CommandDefinition[]; children: ReactNode }) {
  const fallback = useRef<CommandRegistryStore | null>(null); fallback.current ??= createCommandRegistry();
  const selected = registry ?? fallback.current;
  useEffect(() => {
    if (!commands) return;
    const disposers = commands.map((command) => selected.register(command));
    return () => { for (const dispose of disposers) dispose(); };
  }, [commands, selected]);
  return <RegistryContext.Provider value={selected}><ScopeContext.Provider value="global">{children}</ScopeContext.Provider></RegistryContext.Provider>;
}

function scopedContext(scope: string) {
  const parent = useContext(ScopeContext);
  const registry = useCommandRegistry();
  return { registry, scope: scope || parent || "global" };
}
export function CommandScope({ scope = "global", children }: { scope?: string; children: ReactNode }) {
  const registry = useCommandRegistry();
  return <RegistryContext.Provider value={registry}><ScopeContext.Provider value={scope || "global"}>{children}</ScopeContext.Provider></RegistryContext.Provider>;
}

export interface ShortcutProps extends CommandDefinition { children?: ReactNode; }
/** Register one contextual command and attach its platform-aware shortcut to the document. */
export function Shortcut({ id, title, group, description, keywords, shortcut, scopes, disabled = false, run, children }: ShortcutProps) {
  const { registry, scope } = scopedContext(""); const [platform, setPlatform] = useState(() => detectPlatform());
  useEffect(() => { setPlatform(detectPlatform()); }, []);
  useEffect(() => registry.register({ id, title, ...(group === undefined ? {} : { group }), ...(description === undefined ? {} : { description }), ...(keywords === undefined ? {} : { keywords }), ...(shortcut === undefined ? {} : { shortcut }), scopes: scopes?.length ? scopes : [scope], disabled, ...(run ? { run } : {}) }, scope), [registry, id, title, group, description, keywords, shortcut, scopes, scope, disabled, run]);
  useEffect(() => {
    if (!shortcut || disabled || (scopes?.length && !matchesCommandScope(scopes, scope))) return;
    const onKey = (event: KeyboardEvent) => {
      if (isEditableTarget(event.target) && !shortcut.mod && !shortcut.alt) return;
      if (matchesShortcut(event, shortcut, platform)) { event.preventDefault(); run?.(); }
    };
    document.addEventListener("keydown", onKey); return () => document.removeEventListener("keydown", onKey);
  }, [shortcut, disabled, scopes, scope, platform, run]);
  return children === undefined ? null : <span className="ax-shortcut">{children}<kbd className="ax-kbd">{shortcut ? formatShortcut(shortcut, platform) : ""}</kbd></span>;
}

export const Command = Shortcut;
export interface CommandGroupProps extends HTMLAttributes<HTMLDivElement> { label: string; commands: readonly CommandDefinition[]; onRun?: (id: string) => void; empty?: ReactNode; }
/** Display a semantic group of commands; disabled commands remain visible and inert. */
export function CommandGroup({ label, commands, onRun, empty = "没有可用命令", className, ...props }: CommandGroupProps) {
  return <div role="group" aria-label={label} className={cx("ax-workbench-command-group", className)} {...props}><div className="ax-workbench-command-group__label">{label}</div>{commands.length ? commands.map((command) => <button key={command.id} type="button" className="ax-workbench-command-item" disabled={command.disabled} onClick={() => { if (command.disabled) return; command.run?.(); onRun?.(command.id); }}><span><strong>{command.title}</strong>{command.description ? <small>{command.description}</small> : null}</span>{command.shortcut ? <kbd className="ax-kbd">{formatShortcut(command.shortcut)}</kbd> : null}</button>) : <div className="ax-workbench-empty">{empty}</div>}</div>;
}

export function ShortcutRecorder({ value, onChange, platform = detectPlatform(), label = "录制快捷键" }: { value?: ShortcutSpec; onChange: (next: ShortcutSpec | undefined) => void; platform?: "mac" | "other"; label?: string }) {
  const [recording, setRecording] = useState(false);
  const onKeyDown = (event: ReactKeyboardEvent<HTMLButtonElement>) => {
    if (!recording) return;
    event.preventDefault(); event.stopPropagation();
    if (event.key === "Escape") { setRecording(false); return; }
    if (event.key === "Backspace" || event.key === "Delete") { onChange(undefined); setRecording(false); return; }
    const next = shortcutFromKeyboard({ key: event.key, metaKey: event.metaKey, ctrlKey: event.ctrlKey, shiftKey: event.shiftKey, altKey: event.altKey }, platform);
    if (next) { onChange(next); setRecording(false); }
  };
  return <div className="ax-shortcut-recorder"><button type="button" className={"ax-shortcut-recorder__capture" + (recording ? " is-recording" : "")} aria-label={label} aria-pressed={recording} onClick={() => setRecording(true)} onKeyDown={onKeyDown} onBlur={() => setRecording(false)}>{recording ? "请按下新的快捷键…" : value ? formatShortcut(value, platform) : "未设置"}</button><Button size="xs" variant="ghost" disabled={!value} onClick={() => onChange(undefined)}>清除</Button></div>;
}

export function ShortcutConflict({ conflicts, label = "快捷键冲突" }: { conflicts: readonly ConflictRecord[]; label?: string }) {
  if (!conflicts.length) return <div className="ax-shortcut-conflict" role="status"><Icon name="circle-check" size={16} />未发现快捷键冲突</div>;
  return <div className="ax-shortcut-conflict ax-shortcut-conflict--danger" role="alert" aria-label={label}><Icon name="alert-triangle" size={16} /><div><strong>{conflicts.length} 项快捷键冲突</strong><ul>{conflicts.map((conflict) => <li key={conflict.commandIds.join("-") + conflict.shortcut}><kbd className="ax-kbd">{conflict.shortcut}</kbd> {conflict.commandIds.join(" 与 ")}（{conflict.scope}）</li>)}</ul></div></div>;
}

export interface KeyboardHintItem { id?: string; keys: ShortcutSpec | string; label: string; }
export function KeyboardHints({ items, platform = detectPlatform(), label = "快捷键提示", className }: { items: readonly KeyboardHintItem[]; platform?: "mac" | "other"; label?: string; className?: string }) {
  return <ul aria-label={label} className={cx("ax-keyboard-hints", className)}>{items.map((item, index) => <li key={item.id ?? item.label + index}><span>{item.label}</span><kbd className="ax-kbd">{typeof item.keys === "string" ? item.keys : formatShortcut(item.keys, platform)}</kbd></li>)}</ul>;
}

export interface CommandPaletteProps { open: boolean; onClose: () => void; registry?: CommandRegistryStore; scope?: string; title?: string; placeholder?: string; emptyText?: string; }
/** Registry-backed command palette; the registry only invokes consumer-owned commands. */
export function CommandPalette({ open, onClose, registry, scope = "global", title = "命令面板", placeholder = "搜索命令", emptyText = "没有匹配的命令" }: CommandPaletteProps) {
  const local = useCommandRegistry(); const active = registry ?? local; const [version, setVersion] = useState(0);
  useEffect(() => active.subscribe(() => setVersion((value) => value + 1)), [active]);
  const commands = active.list(scope);
  return <AxiomCommandPalette open={open} onClose={onClose} title={title} placeholder={placeholder} emptyText={emptyText} commands={commands.map((command) => ({ id: command.id, label: command.title, ...(command.description === undefined ? {} : { description: command.description }), ...(command.group === undefined ? {} : { group: command.group }), ...(command.keywords === undefined ? {} : { keywords: command.keywords }), ...(command.shortcut === undefined ? {} : { shortcut: formatShortcut(command.shortcut) }), ...(command.disabled ? { disabled: true } : {}), onSelect: () => { active.execute(command.id, scope); } }))} data-command-version={version} />;
}
export { findShortcutConflicts };

