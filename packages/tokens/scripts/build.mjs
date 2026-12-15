/**
 * @file build.mjs
 * @author zhaoxiaowei
 * @date 2026/12/15
 * @responsibility Compile OKLCH token sources and theme aliases into CSS, structured DTCG and ESM data.
 */
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const tokens = JSON.parse(readFileSync(join(root, "tokens.json"), "utf8"));
const themes = JSON.parse(readFileSync(join(root, "themes.json"), "utf8"));
const dist = join(root, "dist");
mkdirSync(dist, { recursive: true });

const cssName = (group, key) => `--ax-${group}-${key}`;
const ref = (value) => {
  if (typeof value !== "string") return String(value);
  const match = value.match(/^\{([^}]+)\}$/);
  if (!match) return value;
  const [group, ...parts] = match[1].split(".");
  return `var(--ax-${group}-${parts.join("-")})`;
};
const declarations = (entries) => entries.map(([key, value]) => `  ${key}: ${value};`).join("\n");

const primitive = [];
for (const [family, steps] of Object.entries(tokens.color)) {
  for (const [step, token] of Object.entries(steps)) {
    primitive.push([`--ax-color-${family}-${step}`, token.$value]);
  }
}
for (const group of ["space", "radius", "size", "border", "z"]) {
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

const themeDeclarations = (theme, scheme) => [
  ...Object.entries(theme[scheme]).map(([key, value]) => [`--ax-${key}`, ref(value)]),
  ...(scheme === "light" ? Object.entries(theme.foundations ?? {}) : []),
  ...Object.entries(theme.compatibility?.[scheme] ?? {}),
];

const themeBlock = (theme, scheme, selector) => {
  const colorScheme = scheme === "dark" ? "  color-scheme: dark;\n" : "  color-scheme: light;\n";
  return `${selector} {\n${colorScheme}${declarations(themeDeclarations(theme, scheme))}\n}`;
};

const blocks = [
  "/* Generated from tokens.json and themes.json. Do not edit by hand. */",
  `:root {\n${declarations(primitive)}\n  --ax-font-size: var(--ax-text-body);\n  --ax-line-height: var(--ax-leading-body);\n}`,
];
mkdirSync(join(dist, "themes"), { recursive: true });
for (const [name, theme] of Object.entries(themes)) {
  const lightSelector = `[data-axiom-theme="${name}"]`;
  const darkSelector = `[data-axiom-theme="${name}"][data-axiom-color-scheme="dark"], [data-axiom-theme="${name}"] [data-axiom-color-scheme="dark"]`;
  const lightBlock = themeBlock(theme, "light", lightSelector);
  const darkBlock = themeBlock(theme, "dark", darkSelector);
  blocks.push(lightBlock, darkBlock);
  writeFileSync(join(dist, "themes", `${name}.css`), `${lightBlock}\n\n${darkBlock}\n`);
}

const css = blocks.join("\n\n");
writeFileSync(join(dist, "tokens.css"), css + "\n");

const dtcg = {
  $description: "Axiom UI color primitives in W3C Design Tokens Community Group format. Semantic aliases live in themes.json.",
  $extensions: { "com.ujnzxw.axiom": { schemaVersion: "1.0", colorSpace: "oklch" } },
  color: Object.fromEntries(Object.entries(tokens.color).map(([family, steps]) => [family, Object.fromEntries(Object.entries(steps).map(([step, token]) => {
    const match = token.$value.match(/^oklch\(([\d.]+)\s+([\d.]+)\s+([\d.]+)(?:\s*\/\s*([\d.]+))?\)$/);
    if (!match) throw new Error(`Expected OKLCH color for ${family}.${step}: ${token.$value}`);
    return [step, { $type: "color", $value: { colorSpace: "oklch", components: [Number(match[1]), Number(match[2]), Number(match[3])], alpha: match[4] === undefined ? 1 : Number(match[4]) } }];
  }))])),
};
writeFileSync(join(dist, "tokens.dtcg.json"), JSON.stringify(dtcg, null, 2) + "\n");

const meta = {
  version: "0.1.0",
  themes: Object.keys(themes),
  colorFamilies: Object.keys(tokens.color),
  semantic: Object.keys(themes.default.light),
};
writeFileSync(join(dist, "index.js"), `export const themeMetadata = ${JSON.stringify(meta)};\nexport const tokenSchemaVersion = '1.0';\n`);
writeFileSync(join(dist, "index.d.ts"), `export declare const themeMetadata: { version: string; themes: string[]; colorFamilies: string[]; semantic: string[] };\nexport declare const tokenSchemaVersion: '1.0';\n`);
console.log(`Built ${primitive.length} primitive variables and ${Object.keys(themes).length} themes.`);
