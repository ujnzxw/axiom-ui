/**
 * @file engine.js
 * @author zhaoxiaowei
 * @date 2026/12/16
 * @responsibility 校验差量配置，编译无全局选择器的明暗主题。浏览器和构建脚本共用同一实现。
 */
import { presets, primitives } from "./data.js";
const names = Object.keys(presets);
const semantic = Object.keys(presets.default.light);
const identifier = /^[a-z][a-z0-9-]*$/;
const record = value => !!value && typeof value === "object" && !Array.isArray(value);
const entries = object => Object.entries(object ?? {});
const mapValues = (object, fn) => Object.fromEntries(entries(object).map(([k,v]) => [k,fn(v)]));
const colorKeys = { type: "object", propertyNames: { enum: semantic }, additionalProperties: { type: "string", minLength: 1 } };
/** 可供编辑器和 CI 使用的配置结构，CSS 值与引用关系由运行时进一步检查。 */
export const themeSchema = {
  $schema: "https://json-schema.org/draft/2020-12/schema", type: "object", additionalProperties: false, required: ["name"],
  properties: {
    name: { type: "string", pattern: identifier.source },
    extends: { enum: names }, light: colorKeys, dark: colorKeys,
    variables: { type:"object", propertyNames: {pattern:identifier.source}, additionalProperties: { type: ["string","number"] } },
    density: { enum: ["comfortable","compact","spacious"] }, motion: { enum: ["normal","reduced"] }
  }
};
function normalize(value) {
  const text = String(value).trim();
  const ref = text.match(/^\{([a-z0-9.-]+)\}$/);
  if (ref) {
    const key = ref[1].replaceAll(".", "-");
    if (!Object.hasOwn(primitives, key)) throw new Error("Unknown reference " + text);
    return "var(--ax-" + key + ")";
  }
  const hasControlCharacter = Array.from(text).some((ch) => {
    const code = ch.charCodeAt(0);
    return code < 32 || code === 127;
  });
  if (!text || text.length > 512 || hasControlCharacter || /[;{}<>@!\\]|\/\*|\*\/|(?:url|expression|image-set)\s*\(/i.test(text)) throw new Error("Invalid CSS value");
  let depth = 0;
  for (const ch of text) {
    if (ch === "(") depth++;
    if (ch === ")" && --depth < 0) throw new Error("Unexpected )");
  }
  if (depth || /["'][^"']*$/.test(text.replace(/"[^"]*"|'[^']*'/g, ""))) throw new Error("Unbalanced CSS value");
  return text;
}
function checkVariables(values) {
  const seen = new Set(), stack = new Set();
  function visit(key) {
    if (seen.has(key)) return;
    if (stack.has(key)) throw new Error("Circular variable: " + key);
    if (!Object.hasOwn(values, key)) throw new Error("Missing variable: " + key);
    stack.add(key);
    for (const [,dep] of values[key].matchAll(/var\(\s*--ax-([\w-]+)/g)) visit(dep);
    stack.delete(key);
    seen.add(key);
  }
  for (const key of Object.keys(values)) visit(key);
}
function resolve(config) {
  if (!record(config) || typeof config.name !== "string" || !identifier.test(config.name)) throw new Error("Invalid theme name");
  for (const [key, val] of entries(config)) {
    if (!Object.hasOwn(themeSchema.properties,key)) throw new Error("Unknown option: " + key);
    if (themeSchema.properties[key].enum && !themeSchema.properties[key].enum.includes(val)) throw new Error("Invalid " + key);
  }
  for (const group of ["variables","light","dark"]) {
    if (!(group in config)) continue;
    if (!record(config[group])) throw new Error("Expected object: " + group);
    for (const [key,value] of entries(config[group])) {
      if (!identifier.test(key) || (group === "variables" ? semantic.includes(key) : !semantic.includes(key))) throw new Error("Invalid " + group + " key: " + key);
      if (typeof value !== "string" && !(group === "variables" && Number.isFinite(value))) throw new Error("Invalid value: " + key);
    }
  }
  const preset = presets[config.extends ?? "default"];
  const foundations = Object.fromEntries(entries(preset.foundations).map(([k,v]) => [k.slice(5),v]));
  const common = { ...primitives, ...foundations };
  const density = config.density ?? "comfortable";
  common.density = primitives["density-" + density];
  if (density !== "comfortable") {
    for (const key of Object.keys(primitives).filter(k => /^(space-|size-control-)/.test(k))) {
      common[key] = "calc(" + primitives[key] + " * var(--ax-density))";
    }
  }
  if (config.motion === "reduced") for (const key of Object.keys(common)) {
    if (key.startsWith("motion-") && common[key].endsWith("ms")) common[key] = "1ms";
  }
  Object.assign(common, mapValues(config.variables, normalize));
  const colors = {};
  for (const scheme of ["light","dark"]) {
    colors[scheme] = mapValues({...preset[scheme], ...config[scheme]}, normalize);
    checkVariables({...common, ...colors[scheme]});
  }
  return {common, ...colors};
}
/** 返回明确的验证结果，不写入 DOM，也不修改预设。 */
export function validateTheme(config) {
  try { resolve(config); return {valid:true,errors:[]}; }
  catch (error) { return {valid:false,errors:[error.message]}; }
}
const declarations = values => entries(values).map(([k,v]) => "  --ax-" + k + ": " + v + ";").join("\n");
/** 每个主题作用在一个显式边界上。嵌套主题自行声明模式，避免父主题的暗色规则穿透。 */
export function createTheme(config) {
  const {common,light,dark} = resolve(config);
  const selector = '[data-axiom-theme="' + config.name + '"]';
  const css = selector + " {\n  color-scheme: light;\n" + declarations({...common,...light}) + "\n}\n" +
    selector + '[data-axiom-color-scheme="dark"] {\n  color-scheme: dark;\n' + declarations(dark) + "\n}\n";
  return {name:config.name, css, light:{...common,...light}, dark:{...common,...dark}};
}
