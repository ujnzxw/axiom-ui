/**
 * @file core.ts
 * @author zhaoxiaowei
 * @date 2026/12/16
 * @responsibility Define optional workbench layout, command, notification, review and diff contracts without persistence or business storage.
 */

export type PanelOrientation = "horizontal" | "vertical";
export interface WorkspaceTab { id: string; title: string; closable?: boolean; disabled?: boolean; }
export interface WorkspacePanel { id: string; title?: string; size: number; minSize?: number; maxSize?: number; collapsed?: boolean; maximized?: boolean; tabs?: WorkspaceTab[]; activeTab?: string; }
export interface WorkspaceState { version: 1; orientation: PanelOrientation; panels: WorkspacePanel[]; }
export interface SplitViewProps { orientation?: PanelOrientation; firstSize?: number; minSize?: number; children: [unknown, unknown]; }

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));
export const WORKSPACE_STATE_VERSION = 1 as const;

/** Normalize external layout data and reject unsupported versions or unsafe duplicate IDs. */
export function normalizeWorkspaceState(input: unknown): WorkspaceState {
  if (!input || typeof input !== "object") return { version: 1, orientation: "horizontal", panels: [] };
  const value = input as Partial<WorkspaceState>;
  if (value.version !== 1) throw new Error("Unsupported workspace layout version");
  if (value.orientation !== "horizontal" && value.orientation !== "vertical") throw new Error("Invalid workspace orientation");
  if (!Array.isArray(value.panels)) throw new Error("Workspace panels must be an array");
  const ids = new Set<string>();
  const panels = value.panels.map((entry, index) => {
    if (!entry || typeof entry !== "object" || typeof entry.id !== "string" || !entry.id.trim()) throw new Error("Panel at " + index + " requires an id");
    if (ids.has(entry.id)) throw new Error("Duplicate panel id: " + entry.id);
    ids.add(entry.id);
    const size = Number.isFinite(entry.size) && entry.size > 0 ? entry.size : 1;
    const parsedMin = entry.minSize === undefined ? 120 : Number(entry.minSize);
    const minSize = Number.isFinite(parsedMin) ? Math.max(0, parsedMin) : 120;
    const parsedMax = entry.maxSize === undefined ? undefined : Number(entry.maxSize);
    const maxSize = parsedMax !== undefined && Number.isFinite(parsedMax) ? Math.max(minSize, parsedMax) : undefined;
    let tabs: WorkspaceTab[] | undefined;
    if (Array.isArray(entry.tabs)) {
      const tabIds = new Set<string>();
      tabs = entry.tabs.flatMap((tab) => {
        if (!tab || typeof tab.id !== "string" || !tab.id.trim() || typeof tab.title !== "string") return [];
        if (tabIds.has(tab.id)) throw new Error("Duplicate tab id: " + tab.id);
        tabIds.add(tab.id);
        return [{ id: tab.id, title: tab.title, ...(tab.closable === false ? { closable: false } : {}), ...(tab.disabled ? { disabled: true } : {}) }];
      });
    }
    const maximized = Boolean(entry.maximized);
    const collapsed = !maximized && Boolean(entry.collapsed);
    return { id: entry.id, ...(entry.title === undefined ? {} : { title: String(entry.title) }), size, minSize, ...(maxSize === undefined ? {} : { maxSize }), ...(collapsed ? { collapsed: true } : {}), ...(maximized ? { maximized: true } : {}), ...(tabs ? { tabs } : {}), ...(typeof entry.activeTab === "string" ? { activeTab: entry.activeTab } : {}) };
  });
  return { version: 1, orientation: value.orientation, panels };
}

export function serializeWorkspace(state: WorkspaceState): string {
  return JSON.stringify(normalizeWorkspaceState(state));
}

export function restoreWorkspace(json: string): WorkspaceState {
  return normalizeWorkspaceState(JSON.parse(json));
}

/** Resize two adjacent panels while honoring each panel's minimum and maximum. */
export function resizePanelPair(panels: WorkspacePanel[], index: number, delta: number, available: number): WorkspacePanel[] {
  const left = panels[index];
  const right = panels[index + 1];
  if (!left || !right || left.collapsed || right.collapsed) return panels;
  const total = Number.isFinite(available) ? Math.max(1, available) : 1;
  const leftPx = (left.size / Math.max(1, left.size + right.size)) * total;
  const minLeft = Math.max(0, left.minSize ?? 0);
  const minRight = Math.max(0, right.minSize ?? 0);
  const maxLeft = Math.min(total - minRight, left.maxSize ?? total);
  const maxRight = Math.min(total - minLeft, right.maxSize ?? total);
  const lower = Math.max(minLeft, total - maxRight);
  const upper = Math.min(maxLeft, total - minRight);
  const nextLeft = lower > upper
    ? minLeft + minRight > 0 ? (minLeft / (minLeft + minRight)) * total : leftPx
    : clamp(leftPx + delta, lower, upper);
  const nextRight = total - nextLeft;
  return panels.map((panel, panelIndex) => panelIndex === index ? { ...panel, size: nextLeft } : panelIndex === index + 1 ? { ...panel, size: Math.max(0, nextRight) } : panel);
}

export function reorderPanels<T extends { id: string }>(panels: readonly T[], from: number, to: number): T[] {
  if (from < 0 || to < 0 || from >= panels.length || to >= panels.length || from === to) return [...panels];
  const next = [...panels];
  const [moved] = next.splice(from, 1);
  if (moved) next.splice(to, 0, moved);
  return next;
}

export function moveFocusIndex(index: number, count: number, key: string): number {
  if (!count) return -1;
  if (key === "Home") return 0;
  if (key === "End") return count - 1;
  if (key === "ArrowRight" || key === "ArrowDown") return (index + 1 + count) % count;
  if (key === "ArrowLeft" || key === "ArrowUp") return (index - 1 + count) % count;
  return index;
}

export type Platform = "mac" | "other";
export interface ShortcutSpec { key: string; mod?: boolean; shift?: boolean; alt?: boolean; }
export interface CommandDefinition { id: string; title: string; group?: string; description?: string; keywords?: readonly string[]; shortcut?: ShortcutSpec; scopes?: readonly string[]; disabled?: boolean; run?: () => void; }
export interface KeyboardLike { key: string; metaKey?: boolean; ctrlKey?: boolean; shiftKey?: boolean; altKey?: boolean; }
export interface ShortcutConflict { shortcut: string; commandIds: [string, string]; scope: string; }

/** Avoid plain-character shortcuts while focus is inside editable controls. */
export function isEditableTarget(target: EventTarget | null | undefined): boolean {
  if (!target || typeof target !== "object") return false;
  const element = target as Partial<HTMLElement>;
  const tag = element.tagName?.toLowerCase();
  const contentEditable = element.getAttribute?.("contenteditable");
  return element.isContentEditable === true || (contentEditable !== null && contentEditable !== undefined && contentEditable !== "false") || tag === "input" || tag === "textarea" || tag === "select" || element.getAttribute?.("role") === "textbox";
}

/** A global command remains available in every narrower context. */
export function matchesCommandScope(scopes: readonly string[] | undefined, scope: string): boolean {
  return !scopes?.length || scopes.includes(scope) || (scope !== "global" && scopes.includes("global"));
}

export function detectPlatform(userAgent = typeof navigator === "undefined" ? "" : navigator.userAgent): Platform {
  return /Mac|iPhone|iPad/i.test(userAgent) ? "mac" : "other";
}

export function shortcutFromKeyboard(event: KeyboardLike, platform: Platform): ShortcutSpec | undefined {
  const key = event.key.toLowerCase();
  if (["meta","control","shift","alt","escape"].includes(key)) return undefined;
  const hasMod = platform === "mac" ? Boolean(event.metaKey) : Boolean(event.ctrlKey);
  return { key, ...(hasMod ? { mod: true } : {}), ...(event.shiftKey ? { shift: true } : {}), ...(event.altKey ? { alt: true } : {}) };
}

export function normalizeShortcut(shortcut: ShortcutSpec): string {
  const parts: string[] = [];
  if (shortcut.mod) parts.push("mod");
  if (shortcut.alt) parts.push("alt");
  if (shortcut.shift) parts.push("shift");
  parts.push(shortcut.key.length === 1 ? shortcut.key.toLowerCase() : shortcut.key);
  return parts.join("+");
}

export function formatShortcut(shortcut: ShortcutSpec, platform = detectPlatform()): string {
  const mod = platform === "mac" ? "⌘" : "Ctrl";
  const alt = platform === "mac" ? "⌥" : "Alt";
  const shift = platform === "mac" ? "⇧" : "Shift";
  return [shortcut.mod ? mod : "", shortcut.alt ? alt : "", shortcut.shift ? shift : "", shortcut.key.length === 1 ? shortcut.key.toUpperCase() : shortcut.key].filter(Boolean).join(platform === "mac" ? "" : "+");
}

export function matchesShortcut(event: KeyboardLike, shortcut: ShortcutSpec, platform: Platform): boolean {
  const mod = platform === "mac" ? event.metaKey : event.ctrlKey;
  return event.key.toLowerCase() === shortcut.key.toLowerCase() && Boolean(shortcut.mod) === Boolean(mod) && Boolean(shortcut.shift) === Boolean(event.shiftKey) && Boolean(shortcut.alt) === Boolean(event.altKey);
}

export function findShortcutConflicts(commands: readonly CommandDefinition[], scopes: readonly string[] = ["global"]): ShortcutConflict[] {
  const activeScopes = scopes.length ? scopes : ["global"];
  const applies = (command: CommandDefinition, scope: string) => matchesCommandScope(command.scopes, scope);
  const active = commands.filter((command) => !command.disabled && command.shortcut && activeScopes.some((scope) => applies(command, scope)));
  const seen = new Map<string, CommandDefinition[]>();
  for (const command of active) {
    const key = normalizeShortcut(command.shortcut!);
    seen.set(key, [...(seen.get(key) ?? []), command]);
  }
  const conflicts: ShortcutConflict[] = [];
  for (const [shortcut, entries] of seen) {
    if (entries.length < 2) continue;
    for (let left = 0; left < entries.length - 1; left += 1) for (let right = left + 1; right < entries.length; right += 1) {
      const shared = activeScopes.filter((scope) => applies(entries[left]!, scope) && applies(entries[right]!, scope));
      if (!shared.length) continue;
      conflicts.push({ shortcut, commandIds: [entries[left]!.id, entries[right]!.id], scope: shared.includes("global") ? "global" : shared[0]! });
    }
  }
  return conflicts;
}

export function filterCommands(commands: readonly CommandDefinition[], query: string, scope = "global"): CommandDefinition[] {
  const needle = query.trim().toLowerCase();
  return commands.filter((command) => matchesCommandScope(command.scopes, scope) && (!needle || [command.title, command.group ?? "", command.description ?? "", ...(command.keywords ?? [])].join(" ").toLowerCase().includes(needle)));
}

export interface CommandRegistryStore {
  readonly id: string;
  register(definition: CommandDefinition, scope?: string): () => void;
  list(scope?: string): CommandDefinition[];
  find(id: string, scope?: string): CommandDefinition | undefined;
  execute(id: string, scope?: string): boolean;
  subscribe(listener: () => void): () => void;
}

let registryCounter = 0;
let registrationCounter = 0;
/** Caller owns command effects. The registry only indexes definitions, scopes and activation. */
export function createCommandRegistry(initial: readonly CommandDefinition[] = []): CommandRegistryStore {
  const commands = new Map<string, { definition: CommandDefinition; scope?: string; token: number }>();
  const listeners = new Set<() => void>();
  const emit = () => { for (const listener of listeners) listener(); };
  const register = (definition: CommandDefinition, scope?: string) => {
    const effectiveScopes = definition.scopes?.length ? definition.scopes : scope ? [scope] : ["global"];
    const key = definition.id + "@" + effectiveScopes.join(",");
    const token = ++registrationCounter;
    const storedDefinition = definition.scopes?.length ? definition : scope ? { ...definition, scopes: [scope] } : definition;
    commands.set(key, { definition: storedDefinition, ...(scope ? { scope } : {}), token });
    emit();
    return () => { if (commands.get(key)?.token === token) { commands.delete(key); emit(); } };
  };
  for (const definition of initial) register(definition);
  const entriesFor = (id: string, scope?: string) => {
    const entries = [...commands.values()].filter((entry) => entry.definition.id === id);
    return scope ? entries.filter((entry) => matchesCommandScope(entry.definition.scopes, scope)) : entries;
  };
  return {
    id: "axiom-command-registry-" + ++registryCounter,
    register,
    list(scope = "global") { return [...commands.values()].map((entry) => entry.definition).filter((command) => matchesCommandScope(command.scopes, scope)); },
    find(id, scope) { return entriesFor(id, scope)[0]?.definition; },
    execute(id, scope) { const found = entriesFor(id, scope).find((entry) => !entry.definition.disabled); if (!found) return false; found.definition.run?.(); return true; },
    subscribe(listener) { listeners.add(listener); return () => { listeners.delete(listener); }; },
  };
}

export interface NotificationRecord { id: string; title: string; description?: string; time: string | Date; category?: string; read?: boolean; priority?: "low" | "normal" | "high" | "urgent"; actions?: ReadonlyArray<{ id: string; label: string; tone?: "default" | "danger"; disabled?: boolean }>; }
export interface NotificationGroupRecord { key: string; label: string; items: NotificationRecord[]; }

export function groupNotifications(items: readonly NotificationRecord[]): NotificationGroupRecord[] {
  const groups = new Map<string, NotificationRecord[]>();
  for (const item of items) {
    const date = item.time instanceof Date ? item.time : null;
    const key = date ? Number.isNaN(date.getTime()) ? "" : [date.getFullYear(), String(date.getMonth() + 1).padStart(2, "0"), String(date.getDate()).padStart(2, "0")].join("-") : String(item.time).slice(0, 10);
    groups.set(key, [...(groups.get(key) ?? []), item]);
  }
  return [...groups.entries()].sort(([a], [b]) => b.localeCompare(a)).map(([key, grouped]) => ({ key, label: key || "未分类", items: grouped }));
}

export interface TraceEventRecord { id: string; name: string; status: "pending" | "running" | "success" | "error" | "waiting" | "skipped" | "cancelled"; timestamp?: string; summary?: string; kind?: string; detail?: unknown; raw?: unknown; }
export interface TraceFilterState { status?: string | undefined; kind?: string | undefined; query?: string | undefined; }
export function filterTraceEvents(events: readonly TraceEventRecord[], filter: TraceFilterState): TraceEventRecord[] {
  const needle = filter.query?.trim().toLowerCase() ?? "";
  return events.filter((event) => (!filter.status || event.status === filter.status) && (!filter.kind || event.kind === filter.kind) && (!needle || [event.name, event.summary ?? "", event.id].join(" ").toLowerCase().includes(needle)));
}

export interface DiffLine { kind: "equal" | "add" | "remove"; text: string; oldLine?: number; newLine?: number; }
/** Bounded LCS line diff. Very large texts are compared by a linear prefix/suffix fallback. */
export function diffLines(before: string, after: string): DiffLine[] {
  if (before === "" && after === "") return [];
  const a = before.split("\n");
  const b = after.split("\n");
  if (a.length * b.length > 1_000_000) {
    const out: DiffLine[] = [];
    let start = 0;
    while (start < a.length && start < b.length && a[start] === b[start]) {
      out.push({ kind: "equal", text: a[start]!, oldLine: start + 1, newLine: start + 1 });
      start += 1;
    }
    let endA = a.length;
    let endB = b.length;
    while (endA > start && endB > start && a[endA - 1] === b[endB - 1]) { endA -= 1; endB -= 1; }
    for (let index = start; index < endA; index += 1) out.push({ kind: "remove", text: a[index]!, oldLine: index + 1 });
    for (let index = start; index < endB; index += 1) out.push({ kind: "add", text: b[index]!, newLine: index + 1 });
    for (let offset = 0; endA + offset < a.length; offset += 1) out.push({ kind: "equal", text: a[endA + offset]!, oldLine: endA + offset + 1, newLine: endB + offset + 1 });
    return out;
  }
  const dp = Array.from({ length: a.length + 1 }, () => new Uint16Array(b.length + 1));
  for (let i = a.length - 1; i >= 0; i -= 1) for (let j = b.length - 1; j >= 0; j -= 1) dp[i]![j] = a[i] === b[j] ? 1 + dp[i + 1]![j + 1]! : Math.max(dp[i + 1]![j]!, dp[i]![j + 1]!);
  const out: DiffLine[] = [];
  let i = 0, j = 0;
  while (i < a.length && j < b.length) {
    if (a[i] === b[j]) { out.push({ kind: "equal", text: a[i]!, oldLine: i + 1, newLine: j + 1 }); i += 1; j += 1; }
    else if (dp[i + 1]![j]! >= dp[i]![j + 1]!) { out.push({ kind: "remove", text: a[i]!, oldLine: i + 1 }); i += 1; }
    else { out.push({ kind: "add", text: b[j]!, newLine: j + 1 }); j += 1; }
  }
  while (i < a.length) out.push({ kind: "remove", text: a[i]!, oldLine: ++i });
  while (j < b.length) out.push({ kind: "add", text: b[j]!, newLine: ++j });
  return out;
}

export interface DiffSplitRow { old?: DiffLine; new?: DiffLine; }
/** Pair contiguous removals and additions for side-by-side diff rendering. */
export function buildSplitDiffRows(lines: readonly DiffLine[]): DiffSplitRow[] {
  const rows: DiffSplitRow[] = [];
  let index = 0;
  while (index < lines.length) {
    const line = lines[index]!;
    if (line.kind === "equal") { rows.push({ old: line, new: line }); index += 1; continue; }
    const removals: DiffLine[] = []; const additions: DiffLine[] = [];
    while (index < lines.length && lines[index]!.kind !== "equal") {
      const change = lines[index]!;
      if (change.kind === "remove") removals.push(change); else additions.push(change);
      index += 1;
    }
    const count = Math.max(removals.length, additions.length);
    for (let offset = 0; offset < count; offset += 1) rows.push({ ...(removals[offset] ? { old: removals[offset] } : {}), ...(additions[offset] ? { new: additions[offset] } : {}) });
  }
  return rows;
}

export interface MemoryRecord { id: string; title: string; summary?: string; content?: string; tags?: readonly string[]; updatedAt?: string; scope?: string; }
export interface ResourceRecord { id: string; title: string; kind?: string; meta?: string; selected?: boolean; disabled?: boolean; }
export interface ReviewArtifact { id: string; title: string; kind?: string; version?: string; status?: "pending" | "approved" | "changes_requested" | "rejected"; preview?: unknown; }
export interface ReceiptEntry { label: string; value: unknown; }

function safeDisplayValue(value: unknown, seen: WeakSet<object>, depth: number): unknown {
  if (depth > 8) return "[depth limit]";
  if (typeof value === "bigint") return value.toString() + "n";
  if (typeof value === "function" || typeof value === "symbol" || typeof value === "undefined") return String(value);
  if (value === null || typeof value !== "object") return value;
  if (value instanceof Date) return Number.isNaN(value.getTime()) ? "Invalid Date" : value.toISOString();
  if (value instanceof Error) return { name: value.name, message: value.message };
  if (seen.has(value)) return "[circular]";
  seen.add(value);
  const output: unknown = value instanceof Map
    ? Object.fromEntries([...value.entries()].slice(0, 200).map(([key, entry]) => [String(key), safeDisplayValue(entry, seen, depth + 1)]))
    : value instanceof Set
      ? [...value].slice(0, 200).map((entry) => safeDisplayValue(entry, seen, depth + 1))
      : Array.isArray(value)
        ? value.slice(0, 200).map((entry) => safeDisplayValue(entry, seen, depth + 1))
        : Object.fromEntries(Object.entries(value).slice(0, 200).map(([key, entry]) => [key, safeDisplayValue(entry, seen, depth + 1)]));
  seen.delete(value);
  return output;
}

/** Format arbitrary runtime data as escaped text for safe inspection components. */
export function formatStructuredValue(value: unknown): string {
  try { return JSON.stringify(safeDisplayValue(value, new WeakSet<object>(), 0), null, 2) ?? String(value); }
  catch { return String(value); }
}

