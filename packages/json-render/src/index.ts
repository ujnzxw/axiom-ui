/**
 * @file index.ts
 * @author zhaoxiaowei
 * @date 2026/12/15
 * @responsibility Define a constrained, framework-neutral UI protocol with validation, action routing and streaming patches.
 */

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
export const ALLOWED_COMPONENTS: readonly UiComponentName[] = ["Stack","Group","Text","Heading","Card","Button","Input","Select","Badge","Alert","Status","Metric","Table","ToolCall","ApprovalRequest","Artifact","Citation","Divider"];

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
  register(id: string, handler: ActionHandler): this { if (!/^[a-z][a-z0-9.-]{1,63}$/.test(id)) throw new Error(`Invalid action id: ${id}`); this.#actions.set(id, handler); return this; }
  has(id: string): boolean { return this.#actions.has(id); }
  list(): string[] { return [...this.#actions.keys()]; }
  async dispatch(reference: ActionReference, state: Readonly<Record<string, unknown>> = {}): Promise<unknown> {
    if (!this.has(reference.action)) throw new Error(`Action is not registered: ${reference.action}`);
    return this.#actions.get(reference.action)!({ params: reference.params ?? {}, state });
  }
}

const propSchemas: Partial<Record<UiComponentName, Record<string, "string" | "number" | "boolean" | "tone" | "action" | "columns" | "items">>> = {
  Text: { text: "string", muted: "boolean", bind: "string" }, Heading: { text: "string", level: "number" }, Card: { title: "string", description: "string", tone: "tone" },
  Button: { label: "string", variant: "string", action: "action", disabled: "boolean" }, Input: { label: "string", name: "string", value: "string", placeholder: "string", bind: "string" },
  Select: { label: "string", name: "string", value: "string", bind: "string", options: "items" }, Badge: { label: "string", tone: "tone" }, Alert: { title: "string", text: "string", tone: "tone" },
  Status: { state: "string", label: "string" }, Metric: { label: "string", value: "string", delta: "string" }, Table: { caption: "string", rows: "items", columns: "columns" },
  ToolCall: { name: "string", state: "string", summary: "string", detail: "string" }, ApprovalRequest: { title: "string", detail: "string", approveAction: "action", rejectAction: "action" },
  Artifact: { title: "string", meta: "string", icon: "string" }, Citation: { index: "number", title: "string", href: "string" },
};
const tones = new Set(["neutral","brand","success","warning","danger","info","accent"]);
const bindPattern = /^[a-zA-Z][a-zA-Z0-9_.-]{0,79}$/;

function validateAction(value: unknown, path: string, errors: string[]) {
  if (typeof value !== "object" || value === null || Array.isArray(value)) { errors.push(`${path} must be an action reference`); return; }
  const action = value as Record<string, unknown>;
  if (typeof action.action !== "string" || !/^[a-z][a-z0-9.-]{1,63}$/.test(action.action)) errors.push(`${path}.action is invalid`);
  if (action.params !== undefined && (typeof action.params !== "object" || action.params === null || Array.isArray(action.params))) errors.push(`${path}.params must be an object`);
  else if (action.params !== undefined && hasUnsafeKey(action.params)) errors.push(`${path}.params contains a forbidden key`);
}

function hasUnsafeKey(value: unknown): boolean { if (Array.isArray(value)) return value.some(hasUnsafeKey); if (typeof value !== "object" || value === null) return false; return Object.entries(value).some(([key, entry]) => key === "__proto__" || key === "prototype" || key === "constructor" || hasUnsafeKey(entry)); }

export function negotiateVersion(requested: string): typeof PROTOCOL_VERSION | null { return requested === PROTOCOL_VERSION ? PROTOCOL_VERSION : null; }

function validateNode(node: unknown, path: string, depth: number, counter: { count: number }, errors: string[]) {
  counter.count += 1;
  if (counter.count > MAX_NODES) { errors.push(`Document exceeds ${MAX_NODES} nodes`); return; }
  if (depth > MAX_DEPTH) { errors.push(`${path} exceeds depth ${MAX_DEPTH}`); return; }
  if (typeof node !== "object" || node === null || Array.isArray(node)) { errors.push(`${path} must be an object`); return; }
  const value = node as Record<string, unknown>;
  if (hasUnsafeKey(value)) { errors.push(`${path} contains a forbidden key`); return; }
  if (typeof value.id !== "string" || !/^[a-zA-Z0-9_-]{1,80}$/.test(value.id)) errors.push(`${path}.id is invalid`);
  if (typeof value.type !== "string" || !ALLOWED_COMPONENTS.includes(value.type as UiComponentName)) { errors.push(`${path}.type is not registered`); return; }
  const schema = propSchemas[value.type as UiComponentName] ?? {};
  const props = value.props;
  if (props !== undefined) {
    if (typeof props !== "object" || props === null || Array.isArray(props)) { errors.push(`${path}.props must be an object`); }
    else for (const [key, entry] of Object.entries(props)) {
      const expected = schema[key];
      if (!expected) { errors.push(`${path}.props.${key} is not allowed`); continue; }
      if (expected === "action") validateAction(entry, `${path}.props.${key}`, errors);
      else if (expected === "tone" && !tones.has(String(entry))) errors.push(`${path}.props.${key} has an unknown tone`);
      else if (expected === "items" && !Array.isArray(entry)) errors.push(`${path}.props.${key} must be an array`);
      else if (expected === "columns" && !Array.isArray(entry)) errors.push(`${path}.props.${key} must be an array`);
      else if (expected !== "items" && expected !== "columns" && expected !== "tone" && typeof entry !== expected) errors.push(`${path}.props.${key} must be ${expected}`);
    }
  }
  if (value.children !== undefined) {
    if (!Array.isArray(value.children)) errors.push(`${path}.children must be an array`);
    else value.children.forEach((child, index) => validateNode(child, `${path}.children[${index}]`, depth + 1, counter, errors));
  }
}

export function validateDocument(input: unknown): ValidationResult {
  const errors: string[] = [];
  if (typeof input !== "object" || input === null || Array.isArray(input)) return { valid: false, errors: ["Document must be an object"] };
  const doc = input as Partial<UiDocument>;
  if (doc.version !== PROTOCOL_VERSION) errors.push(`Unsupported protocol version; expected ${PROTOCOL_VERSION}`);
  validateNode(doc.root, "root", 0, { count: 0 }, errors);
  if (doc.state !== undefined && (typeof doc.state !== "object" || doc.state === null || Array.isArray(doc.state))) errors.push("state must be an object");
  return { valid: errors.length === 0, errors };
}

export function isActionReference(value: unknown): value is ActionReference { return typeof value === "object" && value !== null && typeof (value as ActionReference).action === "string"; }
export function resolveBinding<T>(value: Bound<T>, state: Readonly<Record<string, unknown>>): T | undefined {
  if (typeof value !== "object" || value === null || !("$bind" in value)) return value;
  const path = (value as BoundValue).$bind;
  if (!bindPattern.test(path)) return undefined;
  let cursor: unknown = state;
  for (const part of path.split(".")) { if (typeof cursor !== "object" || cursor === null || !Object.prototype.hasOwnProperty.call(cursor, part)) return undefined; cursor = (cursor as Record<string, unknown>)[part]; }
  return cursor as T;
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

/** Reduce an incomplete stream safely; invalid patches leave the previous document intact. */
export function applyPatch(document: UiDocument, patch: UiPatch): UiDocument {
  let root = document.root;
  if (patch.op === "setRoot") root = patch.node;
  else if (patch.op === "addNode") { if (!hasNode(root, patch.parentId)) throw new Error("Patch parent does not exist"); const updated = mapNode(root, patch.parentId, (node) => ({ ...node, children: [...(node.children ?? []), patch.node] })); if (!updated) throw new Error("Patch parent does not exist"); root = updated; }
  else if (patch.op === "updateProps") { if (!hasNode(root, patch.id)) throw new Error("Patch target does not exist"); const updated = mapNode(root, patch.id, (node) => ({ ...node, props: { ...(node.props ?? {}), ...patch.props } })); if (!updated) throw new Error("Patch target does not exist"); root = updated; }
  else if (patch.op === "appendText") { if (!hasNode(root, patch.id)) throw new Error("Patch target does not exist"); const updated = mapNode(root, patch.id, (node) => ({ ...node, props: { ...(node.props ?? {}), text: `${String(node.props?.text ?? "")}${patch.text}` } })); if (!updated) throw new Error("Patch target does not exist"); root = updated; }
  else if (patch.op === "removeNode") { if (root.id === patch.id) throw new Error("The root node cannot be removed"); if (!hasNode(root, patch.id)) throw new Error("Patch target does not exist"); const updated = mapNode(root, patch.id, () => null); if (!updated) throw new Error("Patch target does not exist"); root = updated; }
  const next = { ...document, root };
  const result = validateDocument(next);
  if (!result.valid) throw new Error(result.errors.join("; "));
  return next;
}
