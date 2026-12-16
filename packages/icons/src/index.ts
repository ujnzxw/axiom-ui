/**
 * @file index.ts
 * @author zhaoxiaowei
 * @date 2026/12/16
 * @responsibility Expose one consistent Lucide 1.81 icon vocabulary shared by React, Vue and static renderers.
 */
import { LUCIDE_ICONS } from "./lucide-geometry.js";
import type { AxiomIconDefinition, AxiomIconName } from "./types.js";

export type { AxiomIconDefinition, AxiomIconName } from "./types.js";

/** Paths use a 24×24 grid and are trusted static data, never HTML supplied by callers. */
export const ICONS: Readonly<Record<AxiomIconName, AxiomIconDefinition>> = LUCIDE_ICONS;

export const ICON_NAMES = Object.freeze(Object.keys(ICONS) as AxiomIconName[]);

export function getIcon(name: AxiomIconName): AxiomIconDefinition {
  return ICONS[name];
}

/** Render trusted built-in geometry as a standalone SVG string. No caller input reaches markup. */
export function iconToSvg(name: AxiomIconName, size = 18, label?: string): string {
  const icon = getIcon(name);
  const paths = icon.paths.map((d) => `<path d="${d}"/>`).join("");
  const circles = (icon.circles ?? []).map(([cx, cy, r]) => `<circle cx="${cx}" cy="${cy}" r="${r}"/>`).join("");
  const accessibility = label ? `role="img" aria-label="${label.replaceAll('"', "&quot;")}"` : 'aria-hidden="true"';
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 24 24" fill="${icon.filled ? "currentColor" : "none"}" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" ${accessibility}>${paths}${circles}</svg>`;
}
