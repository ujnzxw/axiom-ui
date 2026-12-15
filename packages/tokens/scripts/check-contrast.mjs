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

function luminance(value) {
  const match = value.match(/oklch\(([\d.]+)\s+([\d.]+)\s+([\d.]+)/);
  if (!match) throw new Error(`Unsupported color ${value}`);
  const [r, g, b] = oklchToLinear([Number(match[1]), Number(match[2]), Number(match[3])]).map((channel) =>
    Math.min(1, Math.max(0, channel)),
  );
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(a, b) {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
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
      const ratio = contrast(lookup(mapping[fg]), lookup(mapping[bg]));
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
