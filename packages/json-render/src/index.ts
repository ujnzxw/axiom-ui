/**
 * @file index.ts
 * @author zhaoxiaowei
 * @date 2026/12/15
 * @responsibility Define a constrained UI protocol with validation, action routing and streaming patches.
 */
import { boundedData, pathOf, record, safePath, safeSource, scalar, validCollection } from "./values.js";

export { pathOf, updateField } from "./values.js";
export const PROTOCOL_VERSION = "axiom-ui/v1" as const;
export const SUPPORTED_VERSIONS = [PROTOCOL_VERSION] as const;
export const MAX_NODES = 120;
export const MAX_DEPTH = 8;

export interface BoundValue { $bind: string }
export type Bound<T> = T | BoundValue;
export interface ActionReference { action: string; params?: Record<string, unknown>; confirm?: string }
export interface UiNode {
  id: string;
  type: UiComponentName;
  props?: Record<string, unknown>;
  children?: UiNode[];
}
export type UiComponentName =
  | "Stack" | "Group" | "Text" | "Heading" | "Card" | "Button" | "Input" | "Select" | "Badge"
  | "Alert" | "Status" | "Metric" | "Table" | "ToolCall" | "ApprovalRequest" | "Artifact" | "Citation" | "Divider";
export const ALLOWED_COMPONENTS: readonly UiComponentName[] = ["Stack", "Group", "Text", "Heading", "Card", "Button", "Input", "Select", "Badge", "Alert", "Status", "Metric", "Table", "ToolCall", "ApprovalRequest", "Artifact", "Citation", "Divider"];

export interface UiDocument {
  version: typeof PROTOCOL_VERSION;
  root: UiNode;
  state?: Record<string, unknown>;
  streaming?: boolean;
}
export interface ValidationResult { valid: boolean; errors: string[]; }
export interface ActionContext { params: Record<string, unknown>; state: Readonly<Record<string, unknown>>; }
export type ActionHandler = (context: ActionContext) => unknown | Promise<unknown>;

export class ActionRegistry {
  readonly #actions = new Map<string, ActionHandler>();
  register(id: string, handler: ActionHandler): this {
    if (!/^[a-z][a-z0-9.-]{1,63}$/.test(id)) throw new Error("Invalid action id: " + id);
    this.#actions.set(id, handler);
    return this;
  }
  has(id: string): boolean { return this.#actions.has(id); }
  list(): string[] { return [...this.#actions.keys()]; }
  /** 仅执行注册过的动作；文档输入必须满足纯 JSON 预算。 */
  async dispatch(reference: ActionReference, state: Readonly<Record<string, unknown>> = {}): Promise<unknown> {
    if (!this.has(reference.action)) throw new Error("Action is not registered: " + reference.action);
    if (!boundedData(reference)) throw new Error("Action reference is outside the JSON budget");
    return this.#actions.get(reference.action)!({ params: reference.params ?? {}, state });
  }
}

type PropKind = "string" | "number" | "boolean" | "tone" | "action" | "columns" | "items";
const propSchemas: Partial<Record<UiComponentName, Record<string, PropKind>>> = {
  Text: { text: "string", muted: "boolean", bind: "string" }, Heading: { text: "string", level: "number" }, Card: { title: "string", description: "string", tone: "tone" },
  Button: { label: "string", variant: "string", action: "action", disabled: "boolean" }, Input: { label: "string", name: "string", value: "string", placeholder: "string", bind: "string" },
  Select: { label: "string", name: "string", value: "string", bind: "string", options: "items" }, Badge: { label: "string", tone: "tone" }, Alert: { title: "string", text: "string", tone: "tone" },
  Status: { state: "string", label: "string" }, Metric: { label: "string", value: "string", delta: "string" }, Table: { caption: "string", rows: "items", columns: "columns" },
  ToolCall: { name: "string", state: "string", summary: "string", detail: "string" }, ApprovalRequest: { title: "string", detail: "string", approveAction: "action", rejectAction: "action" },
  Artifact: { title: "string", meta: "string", icon: "string" }, Citation: { index: "number", title: "string", href: "string" },
};
const tones = new Set(["neutral", "brand", "success", "warning", "danger", "info", "accent"]);
const textProperties = new Set(["text", "value", "label", "title", "detail", "summary", "description", "meta"]);

function validateAction(value: unknown, path: string, errors: string[]): void {
  if (!record(value)) { errors.push(path + " must be an action reference"); return; }
  if (typeof value.action !== "string" || !/^[a-z][a-z0-9.-]{1,63}$/.test(value.action)) errors.push(path + ".action is invalid");
  if (value.params !== undefined && !record(value.params)) errors.push(path + ".params must be an object");
  if (value.confirm !== undefined && typeof value.confirm !== "string") errors.push(path + ".confirm must be text");
}

export function negotiateVersion(requested: string): typeof PROTOCOL_VERSION | null {
  return requested === PROTOCOL_VERSION ? PROTOCOL_VERSION : null;
}

function validateNode(node: unknown, path: string, depth: number, counter: { count: number; ids: Set<string> }, errors: string[]): void {
  counter.count += 1;
  if (counter.count > MAX_NODES) { errors.push("Document exceeds " + MAX_NODES + " nodes"); return; }
  if (depth > MAX_DEPTH) { errors.push(path + " exceeds depth " + MAX_DEPTH); return; }
  if (!record(node)) { errors.push(path + " must be an object"); return; }
  if (typeof node.id !== "string" || !/^[a-zA-Z0-9_-]{1,80}$/.test(node.id)) errors.push(path + ".id is invalid");
  else if (counter.ids.has(node.id)) errors.push(path + ".id is duplicated: " + node.id);
  else counter.ids.add(node.id);
  if (typeof node.type !== "string" || !ALLOWED_COMPONENTS.includes(node.type as UiComponentName)) {
    errors.push(path + ".type is not registered");
    return;
  }
  const schema = propSchemas[node.type as UiComponentName] ?? {};
  const props = node.props;
  if (props !== undefined) {
    if (!record(props)) errors.push(path + ".props must be an object");
    else {
      for (const [key, entry] of Object.entries(props)) {
        const expected = Object.hasOwn(schema, key) ? schema[key] : undefined;
        if (!expected) { errors.push(path + ".props." + key + " is not allowed"); continue; }
        if (key === "bind") { if (!pathOf(entry)) errors.push(path + ".props.bind must be a safe path"); }
        else if (key === "href") { if (!safeSource(entry)) errors.push(path + ".props.href is not a valid source"); }
        else if (textProperties.has(key) && expected === "string" && record(entry) && pathOf(entry)) continue;
        else if (expected === "action") validateAction(entry, path + ".props." + key, errors);
        else if (expected === "tone" && (typeof entry !== "string" || !tones.has(entry))) errors.push(path + ".props." + key + " has an unknown tone");
        else if ((expected === "items" || expected === "columns") && !validCollection(expected === "columns" ? "columns" : key, entry)) errors.push(path + ".props." + key + " has invalid items");
        else if (expected !== "items" && expected !== "columns" && expected !== "tone" && typeof entry !== expected) errors.push(path + ".props." + key + " must be " + expected);
      }
    }
  }
  if (node.type === "ToolCall" && (!record(props) || typeof props.state !== "string" || !["running", "waiting", "success", "error"].includes(props.state))) {
    errors.push(path + ".props.state must be explicit");
  }
  if (node.children !== undefined) {
    if (!Array.isArray(node.children)) errors.push(path + ".children must be an array");
    else {
      for (const [index, child] of node.children.entries()) {
        validateNode(child, path + ".children[" + index + "]", depth + 1, counter, errors);
        if (counter.count > MAX_NODES) break;
      }
    }
  }
}

/** 校验协议版本、安全绑定、重复节点、可访问字段和数据预算。 */
export function validateDocument(input: unknown): ValidationResult {
  if (!record(input)) return { valid: false, errors: ["Document must be an object"] };
  if (!boundedData(input)) return { valid: false, errors: ["Document contains a forbidden key or exceeds the JSON budget"] };
  const errors: string[] = [];
  if (input.version !== PROTOCOL_VERSION) errors.push("Unsupported protocol version; expected " + PROTOCOL_VERSION);
  validateNode(input.root, "root", 0, { count: 0, ids: new Set() }, errors);
  if (input.state !== undefined && !record(input.state)) errors.push("state must be an object");
  return { valid: errors.length === 0, errors };
}

export function isActionReference(value: unknown): value is ActionReference {
  return record(value) && typeof value.action === "string";
}

export function resolveBinding<T>(value: Bound<T>, state: Readonly<Record<string, unknown>>): T | undefined {
  if (!record(value) || !Object.hasOwn(value, "$bind")) return value as T;
  const path = value.$bind;
  if (!safePath(path)) return undefined;
  let cursor: unknown = state;
  for (const part of path.split(".")) {
    if (!record(cursor) || !Object.hasOwn(cursor, part)) return undefined;
    cursor = cursor[part];
  }
  return cursor as T;
}

/** 解析普通字符串或绑定在文档状态中的标量。 */
export function displayText(value: unknown, state: Record<string, unknown>): string {
  if (!record(value)) return scalar(value);
  const path = pathOf(value);
  return path ? scalar(resolveBinding({ $bind: path }, state)) : "";
}

/** 输入、选择与文本节点的绑定协议。 */
export function fieldValue(props: Record<string, unknown>, state: Record<string, unknown>): string {
  const path = pathOf(props.bind);
  return displayText(path ? { $bind: path } : props.value ?? props.text, state);
}

export type UiPatch =
  | { op: "setRoot"; node: UiNode }
  | { op: "addNode"; parentId: string; node: UiNode }
  | { op: "updateProps"; id: string; props: Record<string, unknown> }
  | { op: "appendText"; id: string; text: string }
  | { op: "removeNode"; id: string };

function mapNode(node: UiNode, target: string, transform: (node: UiNode) => UiNode | null): UiNode | null {
  if (node.id === target) return transform(node);
  if (!node.children) return node;
  return { ...node, children: node.children.map((child) => mapNode(child, target, transform)).filter((child): child is UiNode => child !== null) };
}
function hasNode(node: UiNode, target: string): boolean { return node.id === target || (node.children ?? []).some((child) => hasNode(child, target)); }

/** 仅返回通过完整校验的新文档；失败时抛出错误且不修改输入。 */
export function applyPatch(document: UiDocument, patch: UiPatch): UiDocument {
  const before = validateDocument(document);
  if (!before.valid) throw new Error(before.errors.join("; "));
  if (!boundedData(patch) || !record(patch) || !["setRoot", "addNode", "updateProps", "appendText", "removeNode"].includes(patch.op as string)) throw new Error("Invalid patch");
  if (patch.op === "updateProps" && !record(patch.props)) throw new Error("Invalid patch properties");
  if (patch.op === "appendText" && typeof patch.text !== "string") throw new Error("Invalid patch text");
  let root = document.root;
  if (patch.op === "setRoot") root = patch.node;
  else if (patch.op === "addNode") {
    if (!hasNode(root, patch.parentId)) throw new Error("Patch parent does not exist");
    const updated = mapNode(root, patch.parentId, (node) => ({ ...node, children: [...(node.children ?? []), patch.node] }));
    if (!updated) throw new Error("Patch parent does not exist");
    root = updated;
  } else if (patch.op === "updateProps") {
    if (!hasNode(root, patch.id)) throw new Error("Patch target does not exist");
    const updated = mapNode(root, patch.id, (node) => ({ ...node, props: { ...(node.props ?? {}), ...patch.props } }));
    if (!updated) throw new Error("Patch target does not exist");
    root = updated;
  } else if (patch.op === "appendText") {
    if (!hasNode(root, patch.id)) throw new Error("Patch target does not exist");
    const updated = mapNode(root, patch.id, (node) => {
      if (node.props?.text !== undefined && typeof node.props.text !== "string") throw new Error("Cannot append literal text to a bound value");
      return { ...node, props: { ...(node.props ?? {}), text: String(node.props?.text ?? "") + patch.text } };
    });
    if (!updated) throw new Error("Patch target does not exist");
    root = updated;
  } else if (patch.op === "removeNode") {
    if (root.id === patch.id) throw new Error("The root node cannot be removed");
    if (!hasNode(root, patch.id)) throw new Error("Patch target does not exist");
    const updated = mapNode(root, patch.id, () => null);
    if (!updated) throw new Error("Patch target does not exist");
    root = updated;
  }
  const next = { ...document, root };
  const result = validateDocument(next);
  if (!result.valid) throw new Error(result.errors.join("; "));
  return next;
}
