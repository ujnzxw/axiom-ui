/**
 * @file index.ts
 * @author zhaoxiaowei
 * @date 2026/12/15
 * @responsibility Expose a small, consistent icon vocabulary shared by React, Vue and static renderers.
 */

export type AxiomIconName =
  | "plus" | "minus" | "x" | "check" | "chevron-down" | "chevron-right" | "chevron-left"
  | "arrow-up" | "arrow-right" | "search" | "settings" | "menu" | "panel-left" | "panel-right"
  | "command" | "copy" | "external-link" | "refresh-cw" | "alert-circle" | "alert-triangle" | "info"
  | "circle-check" | "loader" | "file" | "folder" | "paperclip" | "send" | "stop" | "orbit"
  | "terminal" | "database" | "brain" | "shield-check" | "clock" | "trash" | "edit"
  | "more-horizontal" | "eye" | "download" | "wifi" | "ticket" | "activity" | "book-open"
  | "layers" | "undo" | "cloud-offline" | "component" | "sparkles" | "arrow-up-right"
  | "arrow-left" | "table" | "bell" | "compass" | "moon" | "sun";

export interface AxiomIconDefinition {
  readonly paths: readonly string[];
  readonly circles?: readonly (readonly [number, number, number])[];
}

/** Paths use a 24×24 grid and are consumed as strokes, never as untrusted HTML. */
export const ICONS: Readonly<Record<AxiomIconName, AxiomIconDefinition>> = {
  plus: { paths: ["M12 5v14M5 12h14"] },
  minus: { paths: ["M5 12h14"] },
  x: { paths: ["M6 6l12 12M18 6L6 18"] },
  check: { paths: ["M5 12.5l4.2 4.2L19 7"] },
  "chevron-down": { paths: ["M6 9l6 6 6-6"] },
  "chevron-right": { paths: ["M9 6l6 6-6 6"] },
  "chevron-left": { paths: ["M15 6l-6 6 6 6"] },
  "arrow-up": { paths: ["M12 19V5M6 11l6-6 6 6"] },
  "arrow-right": { paths: ["M5 12h14M13 6l6 6-6 6"] },
  search: { paths: ["M20 20l-4.2-4.2"], circles: [[11, 11, 6.5]] },
  settings: { paths: ["M12 8.5a3.5 3.5 0 100 7 3.5 3.5 0 000-7z", "M19.4 15a1.7 1.7 0 00.34 1.88l.05.05-2.82 2.82-.05-.05A1.7 1.7 0 0015 19.4a1.7 1.7 0 00-1 .6 1.7 1.7 0 00-.4 1.1V21h-4v-.07A1.7 1.7 0 008.6 19.4a1.7 1.7 0 00-1.88.34l-.05.05-2.82-2.82.05-.05A1.7 1.7 0 004.6 15a1.7 1.7 0 00-.6-1 1.7 1.7 0 00-1.1-.4H3v-4h.07A1.7 1.7 0 004.6 8.6a1.7 1.7 0 00-.34-1.88l-.05-.05 2.82-2.82.05.05A1.7 1.7 0 009 4.6a1.7 1.7 0 001-.6 1.7 1.7 0 00.4-1.1V3h4v.07A1.7 1.7 0 0015.4 4.6a1.7 1.7 0 001.88-.34l.05-.05 2.82 2.82-.05.05A1.7 1.7 0 0019.4 9c.14.36.35.7.6 1 .3.26.69.4 1.1.4H21v4h-.07A1.7 1.7 0 0019.4 15z"] },
  menu: { paths: ["M4 7h16M4 12h16M4 17h16"] },
  "panel-left": { paths: ["M4 5h16v14H4z", "M9 5v14"] },
  "panel-right": { paths: ["M4 5h16v14H4z", "M15 5v14"] },
  command: { paths: ["M9 6v12M15 6v12M6 9h12M6 15h12", "M9 9a3 3 0 10-3-3 3 3 0 003 3zM15 9a3 3 0 113-3 3 3 0 01-3 3zM9 15a3 3 0 11-3 3 3 3 0 013-3zM15 15a3 3 0 103 3 3 3 0 00-3-3z"] },
  copy: { paths: ["M9 9h11v11H9z", "M5 15H4V4h11v1"] },
  "external-link": { paths: ["M14 4h6v6M20 4l-9 9M18 13v6H5V6h6"] },
  "refresh-cw": { paths: ["M20 7v5h-5M4 17v-5h5", "M6.1 8.2A7 7 0 0119 9l1 3M18 15.8A7 7 0 015 15l-1-3"] },
  "alert-circle": { paths: ["M12 8v5M12 16.5v.1"], circles: [[12, 12, 9]] },
  "alert-triangle": { paths: ["M12 4l9 15H3L12 4zM12 9v4M12 16.5v.1"] },
  info: { paths: ["M12 11v5M12 8v.1"], circles: [[12, 12, 9]] },
  "circle-check": { paths: ["M8.5 12l2.3 2.3 4.7-5"], circles: [[12, 12, 9]] },
  loader: { paths: ["M20 12a8 8 0 11-8-8"] },
  file: { paths: ["M6 3h8l4 4v14H6zM14 3v5h5"] },
  folder: { paths: ["M3 6h7l2 2h9v11H3z"] },
  paperclip: { paths: ["M9 12l5.8-5.8a3 3 0 014.2 4.2l-8 8a5 5 0 01-7.1-7.1l8-8"] },
  send: { paths: ["M4 4l17 8-17 8 3-8-3-8zM7 12h14"] },
  stop: { paths: ["M6 6h12v12H6z"] },
  orbit: { paths: ["M19 12a3 3 0 11-6 0 3 3 0 016 0z", "M5 4c-2 3 5 12 11 16M19 20c2-3-5-12-11-16"] },
  terminal: { paths: ["M4 5h16v14H4zM8 9l3 3-3 3M13 15h4"] },
  database: { paths: ["M4 6c0-1.7 3.6-3 8-3s8 1.3 8 3-3.6 3-8 3-8-1.3-8-3z", "M4 6v6c0 1.7 3.6 3 8 3s8-1.3 8-3V6M4 12v6c0 1.7 3.6 3 8 3s8-1.3 8-3v-6"] },
  brain: { paths: ["M9 5a3 3 0 00-3 3v1a3 3 0 00-1 5.8A3 3 0 007.8 19A3 3 0 0012 18v-6M15 5a3 3 0 013 3v1a3 3 0 011 5.8A3 3 0 0116.2 19A3 3 0 0112 18"] },
  "shield-check": { paths: ["M12 3l7 3v5c0 4.5-2.7 8.2-7 10-4.3-1.8-7-5.5-7-10V6l7-3zM8.8 12l2.1 2.1 4.4-4.8"] },
  clock: { paths: ["M12 7v5l3 2"], circles: [[12, 12, 9]] },
  trash: { paths: ["M4 7h16M9 7V4h6v3M6 7l1 14h10l1-14M10 11v6M14 11v6"] },
  edit: { paths: ["M4 20h4L19 9l-4-4L4 16v4zM13.5 6.5l4 4"] },
  "more-horizontal": { paths: ["M5 12v.1M12 12v.1M19 12v.1"] },
  eye: { paths: ["M2.5 12c2.2-4 5.4-6 9.5-6s7.3 2 9.5 6c-2.2 4-5.4 6-9.5 6s-7.3-2-9.5-6z"], circles: [[12, 12, 2.5]] },
  download: { paths: ["M12 4v11M7.5 11l4.5 4.5 4.5-4.5M5 20h14"] },
  wifi: { paths: ["M3 9c5-4 13-4 18 0M6 12.5c3.5-2.8 8.5-2.8 12 0M9 16c1.8-1.4 4.2-1.4 6 0M12 19.5v.1"] },
  ticket: { paths: ["M4 7h16v3a2 2 0 000 4v3H4v-3a2 2 0 000-4V7zM14 7v10"] },
  activity: { paths: ["M3 12h4l2-6 4 12 2-6h6"] },
  "book-open": { paths: ["M3 5c3-1 6-.5 9 2 3-2.5 6-3 9-2v14c-3-1-6-.5-9 2-3-2.5-6-3-9-2V5zM12 7v14"] },
  layers: { paths: ["M12 3l9 5-9 5-9-5 9-5zM3 12l9 5 9-5M3 16l9 5 9-5"] },
  undo: { paths: ["M8 7L3 12l5 5M3 12h10a6 6 0 016 6v1"] },
  "cloud-offline": { paths: ["M5 16a4 4 0 01.8-7.9A6 6 0 0117 9a4 4 0 012 7.4M4 4l16 16"] },
  component: { paths: ["M12 3l8 4.5v9L12 21l-8-4.5v-9L12 3z", "M12 12l8-4.5M12 12L4 7.5M12 12v9"] },
  sparkles: { paths: ["M12 3l1.2 3.8L17 8l-3.8 1.2L12 13l-1.2-3.8L7 8l3.8-1.2L12 3zM18.5 14l.8 2.2 2.2.8-2.2.8-.8 2.2-.8-2.2-2.2-.8 2.2-.8.8-2.2zM5.5 13l.7 1.8 1.8.7-1.8.7-.7 1.8-.7-1.8-1.8-.7 1.8-.7.7-1.8z"] },
  "arrow-up-right": { paths: ["M7 17L17 7M9 7h8v8"] },
  "arrow-left": { paths: ["M19 12H5M11 6l-6 6 6 6"] },
  table: { paths: ["M4 5h16v14H4z", "M4 10h16M4 15h16M10 5v14"] },
  bell: { paths: ["M6 17h12l-1.5-2V10a4.5 4.5 0 00-9 0v5L6 17zM10 20h4"] },
  compass: { paths: ["M15.5 8.5l-2 5-5 2 2-5 5-2z"], circles: [[12, 12, 9]] },
  moon: { paths: ["M20 15.5A8.5 8.5 0 018.5 4 8.5 8.5 0 1020 15.5z"] },
  sun: { paths: ["M12 8a4 4 0 100 8 4 4 0 000-8zM12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"] },
};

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
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" ${accessibility}>${paths}${circles}</svg>`;
}
