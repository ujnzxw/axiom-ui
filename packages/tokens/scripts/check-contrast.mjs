/**
 * @file check-contrast.mjs
 * @author zhaoxiaowei
 * @date 2026/12/15
 * @responsibility Verify WCAG contrast for semantic token pairs across every theme and color scheme.
 */
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const tokens = JSON.parse(readFileSync(join(root, "tokens.json"), "utf8"));
const themes = JSON.parse(readFileSync(join(root, "themes.json"), "utf8"));

function lookup(ref) {
  if (!ref.startsWith("{")) return ref;
  const [group, family, step] = ref.slice(1, -1).split(".");
  return tokens[group][family][step].$value;
}

function oklchToLinear([L, C, H]) {
  const h = (H * Math.PI) / 180;
  const a = C * Math.cos(h);
  const b = C * Math.sin(h);
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ];
}

const linearToSrgb = (value) => value <= 0.0031308 ? value * 12.92 : 1.055 * value ** (1 / 2.4) - 0.055;
const srgbToLinear = (value) => value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;

function parseColor(value) {
  const oklch = value.match(/^oklch\(([\d.]+)\s+([\d.]+)\s+([\d.]+)(?:\s*\/\s*([\d.]+%?))?\)$/);
  if (oklch) {
    const [r, g, b] = oklchToLinear([Number(oklch[1]), Number(oklch[2]), Number(oklch[3])]).map((channel) => linearToSrgb(Math.min(1, Math.max(0, channel))));
    const alpha = oklch[4] ? (oklch[4].endsWith("%") ? Number(oklch[4].slice(0, -1)) / 100 : Number(oklch[4])) : 1;
    return { r, g, b, a: alpha };
  }
  const hex = value.match(/^#([\da-f]{3}|[\da-f]{6})$/i);
  if (hex) {
    const digits = hex[1].length === 3 ? [...hex[1]].map((part) => part + part).join("") : hex[1];
    return { r: parseInt(digits.slice(0, 2), 16) / 255, g: parseInt(digits.slice(2, 4), 16) / 255, b: parseInt(digits.slice(4, 6), 16) / 255, a: 1 };
  }
  const rgb = value.match(/^rgb\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)(?:\s*[/ ,]\s*([\d.]+%?))?\s*\)$/);
  if (rgb) {
    const alpha = rgb[4] ? (rgb[4].endsWith("%") ? Number(rgb[4].slice(0, -1)) / 100 : Number(rgb[4])) : 1;
    return { r: Number(rgb[1]) / 255, g: Number(rgb[2]) / 255, b: Number(rgb[3]) / 255, a: alpha };
  }
  throw new Error(`Unsupported color ${value}`);
}

function composite(foreground, background) {
  const alpha = Math.min(1, Math.max(0, foreground.a));
  return {
    r: foreground.r * alpha + background.r * (1 - alpha),
    g: foreground.g * alpha + background.g * (1 - alpha),
    b: foreground.b * alpha + background.b * (1 - alpha),
    a: 1,
  };
}

function luminance(color) {
  const r = srgbToLinear(color.r);
  const g = srgbToLinear(color.g);
  const b = srgbToLinear(color.b);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(foreground, background, canvas) {
  const opaqueCanvas = composite(parseColor(canvas), { r: 1, g: 1, b: 1, a: 1 });
  const backgroundOpaque = composite(parseColor(background), opaqueCanvas);
  const foregroundOpaque = composite(parseColor(foreground), backgroundOpaque);
  const [hi, lo] = [luminance(foregroundOpaque), luminance(backgroundOpaque)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

const pairs = [
  ["text", "canvas", 7], ["text-secondary", "canvas", 4.5], ["text-muted", "canvas", 4.5],
  ["brand-text", "canvas", 4.5], ["on-brand", "brand-solid", 4.5], ["danger", "danger-subtle", 4.5],
  ["success", "success-subtle", 4.5], ["warning", "warning-subtle", 4.5], ["info", "info-subtle", 4.5],
];
const failures = [];
const rows = [];
for (const [name, theme] of Object.entries(themes)) {
  for (const scheme of ["light", "dark"]) {
    const mapping = theme[scheme];
    for (const [fg, bg, minimum] of pairs) {
      const ratio = contrast(lookup(mapping[fg]), lookup(mapping[bg]), lookup(mapping.canvas));
      rows.push({ theme: name, scheme, pair: `${fg}/${bg}`, ratio: Number(ratio.toFixed(2)), minimum });
      if (ratio < minimum) failures.push(`${name}/${scheme} ${fg}/${bg}: ${ratio.toFixed(2)} < ${minimum}`);
    }
  }
}
if (failures.length) {
  console.error(failures.join("\n"));
  process.exit(1);
}
const lowest = rows.reduce((a, b) => (a.ratio < b.ratio ? a : b));
console.log(`WCAG checks passed for ${rows.length} semantic pairs; lowest ${lowest.pair} = ${lowest.ratio}:1 (${lowest.theme}/${lowest.scheme}).`);
