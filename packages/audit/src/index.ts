/**
 * @file index.ts
 * @author zhaoxiaowei
 * @date 2026/12/15
 * @responsibility Audit tokens, safety and accessibility with source locations and actionable remediation.
 */
import { readdirSync, readFileSync, statSync } from "node:fs";
import { extname, join, relative } from "node:path";
import ts from "typescript";
import postcss from "postcss";
import * as scssSyntax from "postcss-scss";
import { baseParse, NodeTypes, type ElementNode, type TemplateChildNode } from "@vue/compiler-dom";

export type Severity = "error" | "warning" | "suggestion";
export interface AuditFinding { ruleId: string; severity: Severity; file: string; line: number; column: number; message: string; evidence?: string; suggestion: string; }
export interface AuditOptions { root?: string; tokenPrefix?: string; baseline?: string[]; ignore?: string[]; extraDeprecated?: string[]; forbiddenImports?: string[]; }
export interface AuditReport { findings: AuditFinding[]; scannedFiles: number; counts: Record<Severity, number>; }
export interface AuditBaseline { version: 1; findings: string[]; }

export function findingFingerprint(item: Omit<AuditFinding, "message" | "evidence" | "suggestion">): string { return `${item.ruleId}|${item.file}|${item.line}|${item.column}`; }
const codeExtensions = new Set([".ts", ".tsx", ".js", ".jsx", ".vue", ".css", ".scss"]);
const ignoredDirectories = new Set(["node_modules","dist",".git","coverage","test-results","playwright-report",".cache"]);

export function walkSourceFiles(targets: string[]): string[] {
  const output: string[] = [];
  const visit = (path: string) => { const stat = statSync(path); if (stat.isDirectory()) { if (ignoredDirectories.has(path.split("/").pop() ?? "")) return; for (const name of readdirSync(path)) visit(join(path, name)); } else if (codeExtensions.has(extname(path))) output.push(path); };
  for (const target of targets) visit(target); return output.sort();
}

const literalColor = /(?:#[0-9a-fA-F]{3,8}\b|rgba?\([^)]*\)|hsla?\([^)]*\)|oklch\([^)]*\))/;
const allowedLiteral = /^(?:transparent|currentColor|inherit|none|0|0px|1px|100%)$/i;

function lineAt(text: string, index: number): { line: number; column: number } { const before = text.slice(0, index); const lines = before.split("\n"); return { line: lines.length, column: (lines.at(-1)?.length ?? 0) + 1 }; }

function scanCss(file: string, text: string, offsetLine: number, tokenPrefix: string, findings: AuditFinding[]) {
  let root: postcss.Root;
  try {
    root = file.endsWith(".scss") ? postcss().process(text, { syntax: scssSyntax, from: undefined }).root : postcss.parse(text);
  } catch {
    return;
  }
  root.walkDecls((declaration) => {
    const property = declaration.prop.toLowerCase(); const value = declaration.value.trim(); const start = declaration.source?.start ?? { line: 1, column: 1 }; const loc = { file, line: start.line + offsetLine, column: start.column };
    if (literalColor.test(value) && !value.includes("var(--")) findings.push({ ...loc, ruleId: "token/no-literal-color", severity: "warning", evidence: `${property}: ${value}`, message: "组件层直接使用了颜色字面量。", suggestion: `改用 var(${tokenPrefix}-...) 语义令牌；主题差异放入 tokens/themes。` });
    if (property === "font-size" && /\d+(?:\.\d+)?(?:px|rem|em)/.test(value) && !value.includes("var(--")) findings.push({ ...loc, ruleId: "token/no-raw-font-size", severity: "warning", evidence: `${property}: ${value}`, message: "字号未使用统一排版令牌。", suggestion: `改用 var(${tokenPrefix}-text-...)。` });
    if (/^(?:padding|padding-inline|padding-block|gap|row-gap|column-gap|margin|margin-inline|margin-block)$/.test(property) && /(?:^|\s)(?:[1-9]\d*\.?\d*)px/.test(value) && !value.includes("var(--")) findings.push({ ...loc, ruleId: "token/no-raw-spacing", severity: "suggestion", evidence: `${property}: ${value}`, message: "间距使用了手工像素值。", suggestion: `优先改用 var(${tokenPrefix}-space-...)，特殊布局尺寸可保留并说明原因。` });
    if (property === "border-radius" && !value.includes("var(--") && !allowedLiteral.test(value) && /\d/.test(value)) findings.push({ ...loc, ruleId: "token/no-raw-radius", severity: "suggestion", evidence: `${property}: ${value}`, message: "圆角未使用 Axiom 半径标尺。", suggestion: `改用 var(${tokenPrefix}-radius-...)。` });
    if (property === "box-shadow" && !value.includes("var(--") && value !== "none") findings.push({ ...loc, ruleId: "token/no-raw-shadow", severity: "warning", evidence: `${property}: ${value}`, message: "组件自行定义阴影容易破坏层级。", suggestion: `改用 var(${tokenPrefix}-shadow-...)。` });
    if (property === "z-index" && !value.includes("var(--") && /^-?\d+$/.test(value)) findings.push({ ...loc, ruleId: "token/no-raw-z-index", severity: "warning", evidence: `${property}: ${value}`, message: "z-index 未使用全局层级令牌。", suggestion: `改用 var(${tokenPrefix}-z-...)。` });
  });
}

function propertyName(name: ts.JsxAttributeName): string { return ts.isIdentifier(name) ? name.text : name.getText(); }
/** 绝对导入和本地协议会绕过包契约。宿主可追加明确的禁用包名。 */
function isExternalSource(specifier: string, forbidden: string[]) {
  return /^(?:file:|link:|\/|[a-z]:[\\/])/i.test(specifier) || forbidden.some((name) => specifier === name || specifier.startsWith(name + "/"));
}
function scanTsx(file: string, text: string, findings: AuditFinding[], extraDeprecated: string[], forbidden: string[]) {
  const kind = file.endsWith(".tsx") ? ts.ScriptKind.TSX : file.endsWith(".jsx") ? ts.ScriptKind.JSX : ts.ScriptKind.TS;
  const source = ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true, kind);
  const loc = (node: ts.Node) => { const pos = source.getLineAndCharacterOfPosition(node.getStart(source)); return { file, line: pos.line + 1, column: pos.character + 1 }; };
  const visit = (node: ts.Node) => {
    if (ts.isImportDeclaration(node) && ts.isStringLiteral(node.moduleSpecifier) && isExternalSource(node.moduleSpecifier.text, forbidden)) findings.push({ ...loc(node), ruleId: "architecture/no-business-import", severity: "error", evidence: node.moduleSpecifier.text, message: "共享设计系统不得依赖具体业务项目。", suggestion: "把产品专属逻辑留在产品仓库，Axiom 只保留稳定的公开契约。" });
    if (ts.isPropertyAccessExpression(node) && node.name.text === "dangerouslySetInnerHTML") findings.push({ ...loc(node), ruleId: "security/no-raw-html", severity: "error", evidence: node.getText(source), message: "检测到不受约束的 HTML 注入入口。", suggestion: "改为文本节点或通过受控组件渲染结构化数据。" });
    if (ts.isJsxOpeningElement(node) || ts.isJsxSelfClosingElement(node)) {
      const tag = node.tagName.getText(source); const attrs = node.attributes.properties.filter(ts.isJsxAttribute);
      if (tag === "IconButton" || tag === "AxiomIconButton") { const label = attrs.find((attr) => ["label","aria-label"].includes(propertyName(attr.name))); if (!label) findings.push({ ...loc(node), ruleId: "a11y/icon-button-name", severity: "error", evidence: node.getText(source).slice(0, 120), message: "图标按钮缺少可访问名称。", suggestion: "传入 label 或 aria-label，Tooltip 不能替代名称。" }); }
      const style = attrs.find((attr) => propertyName(attr.name) === "style"); if (style?.initializer && literalColor.test(style.initializer.getText(source))) findings.push({ ...loc(style), ruleId: "token/no-inline-color", severity: "warning", evidence: style.getText(source).slice(0, 120), message: "内联样式包含硬编码颜色。", suggestion: "改用语义 Token 或组件 variant。" });
      for (const deprecated of extraDeprecated) if (tag.includes(deprecated)) findings.push({ ...loc(node), ruleId: "api/deprecated", severity: "warning", evidence: tag, message: `使用了已弃用的组件 ${deprecated}。`, suggestion: "迁移到 Axiom 对应组件，并在迁移矩阵记录。" });
    }
    ts.forEachChild(node, visit);
  };
  visit(source);
}

function templateText(node: ElementNode): string {
  return node.children.map((child: TemplateChildNode) => {
    if (child.type === NodeTypes.TEXT) return child.content;
    if (child.type === NodeTypes.INTERPOLATION) return "expression";
    if (child.type === NodeTypes.ELEMENT) return templateText(child);
    return "";
  }).join(" ").trim();
}

function scanVue(file: string, text: string, findings: AuditFinding[], extraDeprecated: string[]) {
  const start = text.indexOf("<template>"); const end = text.lastIndexOf("</template>");
  if (start >= 0 && end > start) {
    const template = text.slice(start + 10, end); const baseLine = lineAt(text, start + 10).line - 1;
    const ast = baseParse(template);
    const visit = (node: TemplateChildNode) => {
      if (node.type !== NodeTypes.ELEMENT) return;
      const element = node as ElementNode; const attributes = new Map<string, string>();
      for (const property of element.props) {
        if (property.type === NodeTypes.ATTRIBUTE) attributes.set(property.name, property.value?.content ?? "");
        else if (property.type === NodeTypes.DIRECTIVE && property.name === "html") { const pos = property.loc.start; findings.push({ file, line: baseLine + pos.line, column: pos.column + 1, ruleId: "security/no-raw-html", severity: "error", evidence: "v-html", message: "模板允许注入原始 HTML。", suggestion: "使用结构化数据或纯文本插值。" }); }
      }
      const tagName = element.tag; const pos = element.loc.start; const loc = { file, line: baseLine + pos.line, column: pos.column + 1 };
      const evidence = `<${tagName}${attributes.size ? ` ${[...attributes.keys()].join(" ")}` : ""}>`;
      if (tagName === "AppIconButton" || tagName === "AxiomIconButton") {
        if (!attributes.has("label") && !attributes.has("aria-label")) findings.push({ ...loc, ruleId: "a11y/icon-button-name", severity: "error", evidence, message: "图标按钮缺少 label 或 aria-label。", suggestion: "提供用户可理解的 accessible name。" });
      } else if (tagName === "button" && !attributes.has("aria-label") && !attributes.has("aria-labelledby") && !templateText(element)) {
        const hasIcon = element.children.some((child) => child.type === NodeTypes.ELEMENT && ["svg", "AppIcon", "AxiomIcon"].includes(child.tag));
        if (hasIcon) findings.push({ ...loc, ruleId: "a11y/icon-button-name", severity: "error", evidence, message: "仅图标按钮没有可访问名称。", suggestion: "使用 AppIconButton/AxiomIconButton，或为原生按钮添加 aria-label。" });
      }
      for (const deprecated of extraDeprecated) if (tagName === deprecated) findings.push({ ...loc, ruleId: "api/deprecated", severity: "warning", evidence: tagName, message: `${deprecated} 已列入迁移清单。`, suggestion: "迁移到 Axiom UI 对应组件。" });
      element.children.forEach(visit);
    };
    ast.children.forEach(visit);
  }
  for (const style of text.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/g)) {
    const offset = lineAt(text, style.index ?? 0).line - 1; const styleFile = /lang=["']scss["']/.test(style[0]) ? `${file}.scss` : file; scanCss(styleFile, style[1]!, offset, "--ax", findings);
  }
  const script = text.match(/<script\b[^>]*>([\s\S]*?)<\/script>/); if (script) { const line = lineAt(text, (script.index ?? 0) + script[0].indexOf(script[1]!)).line - 1; scanTsSegment(file, script[1]!, line, findings, extraDeprecated); }
}
function scanTsSegment(file: string, text: string, _offset: number, findings: AuditFinding[], extraDeprecated: string[]) {
  if (/dangerouslySetInnerHTML|v-html/.test(text)) findings.push({ file, line: 1, column: 1, ruleId: "security/no-raw-html", severity: "error", evidence: "raw html", message: "脚本中检测到原始 HTML 注入。", suggestion: "改用受控组件或文本渲染。" });
  for (const deprecated of extraDeprecated) if (text.includes(deprecated)) findings.push({ file, line: 1, column: 1, ruleId: "api/deprecated", severity: "warning", evidence: deprecated, message: `脚本仍引用 ${deprecated}。`, suggestion: "完成迁移或登记明确的基线退出条件。" });
}

export function auditText(file: string, text: string, options: AuditOptions = {}): AuditFinding[] {
  const findings: AuditFinding[] = []; const prefix = options.tokenPrefix ?? "--ax"; const deprecated = options.extraDeprecated ?? []; const ext = extname(file);
  if (ext === ".css" || ext === ".scss") scanCss(file, text, 0, prefix, findings);
  else if (ext === ".tsx" || ext === ".jsx" || ext === ".ts" || ext === ".js") scanTsx(file, text, findings, deprecated, options.forbiddenImports ?? []);
  else if (ext === ".vue") scanVue(file, text, findings, deprecated);
  return findings;
}

export function auditPaths(targets: string[], options: AuditOptions = {}): AuditReport {
  const files = walkSourceFiles(targets); const findings: AuditFinding[] = []; let scannedFiles = 0;
  for (const file of files) { const rel = options.root ? relative(options.root, file) : file; if (options.ignore?.some((pattern) => rel.includes(pattern))) continue; scannedFiles += 1; findings.push(...auditText(rel, readFileSync(file, "utf8"), options)); }
  const allowedBaseline = new Set(options.baseline ?? []); const active = findings.filter((item) => !allowedBaseline.has(findingFingerprint(item)));
  return { findings: active, scannedFiles, counts: { error: active.filter((f) => f.severity === "error").length, warning: active.filter((f) => f.severity === "warning").length, suggestion: active.filter((f) => f.severity === "suggestion").length } };
}

export function parseBaseline(file: string): AuditBaseline { const parsed = JSON.parse(readFileSync(file, "utf8")) as Partial<AuditBaseline>; if (parsed.version !== 1 || !Array.isArray(parsed.findings)) throw new Error("Invalid Axiom audit baseline"); return { version: 1, findings: parsed.findings.filter((value): value is string => typeof value === "string") }; }
export function formatFinding(item: AuditFinding): string { return `${item.file}:${item.line}:${item.column} [${item.severity}] ${item.ruleId} ${item.message}${item.evidence ? ` (${item.evidence})` : ""} — ${item.suggestion}`; }
