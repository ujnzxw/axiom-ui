/**
 * @file build.mjs
 * @author zhaoxiaowei
 * @date 2026/12/15
 * @responsibility Compile OKLCH token sources and theme aliases into CSS, structured DTCG and ESM data.
 */
import { cpSync, rmSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const tokens = JSON.parse(readFileSync(join(root, "tokens.json"), "utf8"));
const themes = JSON.parse(readFileSync(join(root, "themes.json"), "utf8"));
const dist = join(root, "dist");
mkdirSync(dist, { recursive: true });

const cssName = (group, key) => `--ax-${group}-${key}`;
const primitive = [];
for (const [family, steps] of Object.entries(tokens.color)) {
  for (const [step, token] of Object.entries(steps)) {
    primitive.push([`--ax-color-${family}-${step}`, token.$value]);
  }
}
for (const group of ["space", "radius", "size", "border", "z", "opacity", "focus", "component", "breakpoint", "layout"]) {
  for (const [key, token] of Object.entries(tokens[group])) {
    primitive.push([cssName(group, key), token.$value]);
  }
}
primitive.push(["--ax-font-sans", tokens.font.sans.$value.join(", ")]);
primitive.push(["--ax-font-mono", tokens.font.mono.$value.join(", ")]);
for (const [key, token] of Object.entries(tokens.font.weight)) {
  primitive.push([`--ax-font-weight-${key}`, token.$value]);
}
for (const [key, token] of Object.entries(tokens.font.text)) {
  primitive.push([`--ax-text-${key}`, token.$value.fontSize]);
  primitive.push([`--ax-leading-${key}`, token.$value.lineHeight]);
  primitive.push([`--ax-tracking-${key}`, token.$value.letterSpacing]);
}
for (const [key, token] of Object.entries(tokens.shadow)) {
  const v = token.$value;
  primitive.push([`--ax-shadow-${key}`, `${v.offsetX} ${v.offsetY} ${v.blur} ${v.spread} ${v.color}`]);
}
for (const [key, token] of Object.entries(tokens.motion)) {
  const value = token.$type === "cubicBezier" ? `cubic-bezier(${token.$value.join(", ")})` : token.$value;
  primitive.push([`--ax-motion-${key}`, value]);
}
for (const [key, token] of Object.entries(tokens.density)) {
  primitive.push([`--ax-density-${key}`, token.$value]);
}

primitive.push(["--ax-font-size", "var(--ax-text-body)"], ["--ax-line-height", "var(--ax-leading-body)"]);
const values = Object.fromEntries(primitive.map(([key, value]) => [key.slice(5), String(value)]));
const header = "/** @file data.js @author zhaoxiaowei @date 2026/12/16 */\n";
writeFileSync(join(dist, "data.js"), header + "export const presets = " + JSON.stringify(themes) + ";\nexport const primitives = " + JSON.stringify(values) + ";\n");
for (const file of ["engine.js", "index.d.ts"]) cpSync(join(root, "src", file), join(dist, file));
const { createTheme, themeSchema } = await import("../dist/engine.js");
writeFileSync(join(dist, "theme.schema.json"), JSON.stringify(themeSchema, null, 2) + "\n");
// 预设可能下线，避免旧 CSS 在连续构建中进入发布包。
rmSync(join(dist, "themes"), { recursive: true, force: true });
mkdirSync(join(dist, "themes"), { recursive: true });
const blocks = [];
for (const name of Object.keys(themes)) {
  const { css } = createTheme({ name, extends: name });
  blocks.push(css);
  writeFileSync(join(dist, "themes", name + ".css"), css);
}
writeFileSync(join(dist, "tokens.css"), blocks.join("\n"));

const dtcg = {
  $description: "Axiom UI primitives and foundations in W3C Design Tokens Community Group format. Semantic aliases live in themes.json.",
  $extensions: { "com.ujnzxw.axiom": { schemaVersion: "1.0", colorSpace: "oklch" } },
  color: Object.fromEntries(Object.entries(tokens.color).map(([family, steps]) => [family, Object.fromEntries(Object.entries(steps).map(([step, token]) => {
    const match = token.$value.match(/^oklch\(([\d.]+)\s+([\d.]+)\s+([\d.]+)(?:\s*\/\s*([\d.]+))?\)$/);
    if (!match) throw new Error(`Expected OKLCH color for ${family}.${step}: ${token.$value}`);
    return [step, { $type: "color", $value: { colorSpace: "oklch", components: [Number(match[1]), Number(match[2]), Number(match[3])], alpha: match[4] === undefined ? 1 : Number(match[4]) } }];
  }))])),
};
// 非颜色令牌保留其层次与 DTCG 类型，使设计工具无需解析 CSS 变量即可读取。
for (const group of ["space", "radius", "size", "border", "z", "density", "opacity", "layout", "breakpoint", "focus", "component"]) {
  const type = group === "z" || group === "density" || group === "opacity" ? "number" : group === "component" ? "string" : "dimension";
  dtcg[group] = Object.fromEntries(Object.entries(tokens[group]).map(([key, token]) => [key, { $type: type, $value: token.$value }]));
}
dtcg.motion = Object.fromEntries(Object.entries(tokens.motion).map(([key, token]) => [key, { $type: token.$type, $value: token.$value }]));
dtcg.shadow = Object.fromEntries(Object.entries(tokens.shadow).map(([key, token]) => [key, { $type: "shadow", $value: token.$value }]));
dtcg.font = {
  sans: { $type: "fontFamily", $value: tokens.font.sans.$value },
  mono: { $type: "fontFamily", $value: tokens.font.mono.$value },
  weight: Object.fromEntries(Object.entries(tokens.font.weight).map(([key, token]) => [key, { $type: "fontWeight", $value: token.$value }])),
  text: Object.fromEntries(Object.entries(tokens.font.text).map(([key, token]) => [key, { $type: "typography", $value: token.$value }])),
};
writeFileSync(join(dist, "tokens.dtcg.json"), JSON.stringify(dtcg, null, 2) + "\n");

const meta = {
  version: JSON.parse(readFileSync(join(root, "package.json"), "utf8")).version,
  themes: Object.keys(themes),
  colorFamilies: Object.keys(tokens.color),
  semantic: Object.keys(themes.default.light),
};
writeFileSync(join(dist, "index.js"), `export * from "./engine.js"; export const themeMetadata = ${JSON.stringify(meta)};\nexport const tokenSchemaVersion = '1.0';\n`);

console.log(`Built ${primitive.length} primitive variables and ${Object.keys(themes).length} themes.`);
