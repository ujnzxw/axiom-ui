/**
 * @file index.ts
 * @author zhaoxiaowei
 * @date 2026/12/15
 * @responsibility Expose a small, consistent icon vocabulary shared by React, Vue and static renderers.
 */

export type AxiomIconName =
  | "plus"
  | "minus"
  | "x"
  | "check"
  | "chevron-down"
  | "chevron-right"
  | "chevron-left"
  | "arrow-up"
  | "arrow-right"
  | "search"
  | "settings"
  | "menu"
  | "panel-left"
  | "panel-right"
  | "command"
  | "copy"
  | "external-link"
  | "refresh-cw"
  | "alert-circle"
  | "alert-triangle"
  | "info"
  | "circle-check"
  | "loader"
  | "file"
  | "folder"
  | "paperclip"
  | "send"
  | "stop"
  | "orbit"
  | "terminal"
  | "database"
  | "brain"
  | "shield-check"
  | "clock"
  | "trash"
  | "edit"
  | "more-horizontal"
  | "eye"
  | "download"
  | "wifi"
  | "ticket"
  | "activity"
  | "book-open"
  | "layers"
  | "undo"
  | "cloud-offline"
  | "component"
  | "sparkles"
  | "arrow-up-right"
  | "arrow-left"
  | "table"
  | "bell"
  | "compass"
  | "moon"
  | "sun"
  | "archive"
  | "arrow-down"
  | "arrow-left-right"
  | "book"
  | "bot"
  | "boxes"
  | "cable"
  | "calendar"
  | "chart-line"
  | "chart-no-axes-combined"
  | "circle-help"
  | "circle-minus"
  | "circle-x"
  | "close"
  | "cpu"
  | "eye-off"
  | "file-check"
  | "file-diff"
  | "file-text"
  | "files"
  | "filter"
  | "folder-open"
  | "folder-plus"
  | "hand"
  | "history"
  | "image"
  | "keyboard"
  | "list-checks"
  | "loading"
  | "lock"
  | "logout"
  | "map-pin"
  | "maximize"
  | "maximize-2"
  | "message"
  | "message-circle"
  | "minimize"
  | "minimize-2"
  | "monitor"
  | "more"
  | "mouse-pointer-2"
  | "network"
  | "panel-left-close"
  | "panel-left-open"
  | "pencil"
  | "pin"
  | "pin-filled"
  | "radar"
  | "refresh"
  | "retry"
  | "route"
  | "router"
  | "server"
  | "share-2"
  | "sidebar"
  | "smartphone"
  | "sparkle"
  | "square"
  | "star"
  | "stethoscope"
  | "thumbs-down"
  | "thumbs-up"
  | "upload"
  | "user"
  | "wallet"
  | "wand-sparkles"
  | "warning"
  | "wifi-off"
  | "wrench"
  | "zap";

export interface AxiomIconDefinition {
  readonly paths: readonly string[];
  readonly circles?: readonly (readonly [number, number, number])[];
  readonly filled?: boolean;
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
  "archive": { paths: ["M3 3H21A1 1 0 0 1 22 4V7A1 1 0 0 1 21 8H3A1 1 0 0 1 2 7V4A1 1 0 0 1 3 3Z","M4 8v11a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8","M10 12h4"] },
  "arrow-down": { paths: ["M12 5v14","m19 12-7 7-7-7"] },
  "arrow-left-right": { paths: ["M8 3 4 7l4 4","M4 7h16","m16 21 4-4-4-4","M20 17H4"] },
  "book": { paths: ["M12 5v16","M20.001 19A2 2 0 0022 17V5a2 2 0 00-1.999-2L16 3.002A5 5 0 0012 5a5 5 0 00-4-2H4a2 2 0 00-2 2v12a2 2 0 001.999 2H8a5 5 0 014 2 5 5 0 014-2z"] },
  "bot": { paths: ["M12 8V4H8","M6 8H18A2 2 0 0 1 20 10V18A2 2 0 0 1 18 20H6A2 2 0 0 1 4 18V10A2 2 0 0 1 6 8Z","M2 14h2","M20 14h2","M15 13v2","M9 13v2"] },
  "boxes": { paths: ["M2.97 12.92A2 2 0 0 0 2 14.63v3.24a2 2 0 0 0 .97 1.71l3 1.8a2 2 0 0 0 2.06 0L12 19v-5.5l-5-3-4.03 2.42Z","m7 16.5-4.74-2.85","m7 16.5 5-3","M7 16.5v5.17","M12 13.5V19l3.97 2.38a2 2 0 0 0 2.06 0l3-1.8a2 2 0 0 0 .97-1.71v-3.24a2 2 0 0 0-.97-1.71L17 10.5l-5 3Z","m17 16.5-5-3","m17 16.5 4.74-2.85","M17 16.5v5.17","M7.97 4.42A2 2 0 0 0 7 6.13v4.37l5 3 5-3V6.13a2 2 0 0 0-.97-1.71l-3-1.8a2 2 0 0 0-2.06 0l-3 1.8Z","M12 8 7.26 5.15","m12 8 4.74-2.85","M12 13.5V8"] },
  "cable": { paths: ["M17 19a1 1 0 0 1-1-1v-2a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2a1 1 0 0 1-1 1z","M17 21v-2","M19 14V6.5a1 1 0 0 0-7 0v11a1 1 0 0 1-7 0V10","M21 21v-2","M3 5V3","M4 10a2 2 0 0 1-2-2V6a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2a2 2 0 0 1-2 2z","M7 5V3"] },
  "calendar": { paths: ["M8 2v3","M16 2v3","M5 3H19A2 2 0 0 1 21 5V19A2 2 0 0 1 19 21H5A2 2 0 0 1 3 19V5A2 2 0 0 1 5 3Z","M3 9h18"] },
  "chart-line": { paths: ["M3 3v16a2 2 0 0 0 2 2h16","m19 9-5 5-4-4-3 3"] },
  "chart-no-axes-combined": { paths: ["M12 16v5","M16 14.639V21","M20 10.656V21","m22 3-8.646 8.646a.5.5 0 0 1-.708 0L9.354 8.354a.5.5 0 0 0-.707 0L2 15","M4 18.463V21","M8 14.656V21"] },
  "circle-help": { paths: ["M9 9.5a3 2.5 0 016 0c0 2-2 2-3 3.5","M12 17h.01"], circles: [[12,12,10]] },
  "circle-minus": { paths: ["M8 12h8"], circles: [[12,12,10]] },
  "circle-x": { paths: ["m15 9-6 6","m9 9 6 6"], circles: [[12,12,10]] },
  "close": { paths: ["M18 6 6 18","m6 6 12 12"] },
  "cpu": { paths: ["M12 20v2","M12 2v2","M17 20v2","M17 2v2","M2 12h2","M2 17h2","M2 7h2","M20 12h2","M20 17h2","M20 7h2","M7 20v2","M7 2v2","M6 4H18A2 2 0 0 1 20 6V18A2 2 0 0 1 18 20H6A2 2 0 0 1 4 18V6A2 2 0 0 1 6 4Z","M9 8H15A1 1 0 0 1 16 9V15A1 1 0 0 1 15 16H9A1 1 0 0 1 8 15V9A1 1 0 0 1 9 8Z"] },
  "eye-off": { paths: ["M10.733 5.076a10.744 10.744 0 0 1 11.205 6.575 1 1 0 0 1 0 .696 10.747 10.747 0 0 1-1.444 2.49","M14.084 14.158a3 3 0 0 1-4.242-4.242","M17.479 17.499a10.75 10.75 0 0 1-15.417-5.151 1 1 0 0 1 0-.696 10.75 10.75 0 0 1 4.446-5.143","m2 2 20 20"] },
  "file-check": { paths: ["M10.5 22H6a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.706.706l3.588 3.588A2.4 2.4 0 0 1 20 8v6","M14 2v5a1 1 0 0 0 1 1h5","m14 20 2 2 4-4"] },
  "file-diff": { paths: ["M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z","M9 10h6","M12 13V7","M9 17h6"] },
  "file-text": { paths: ["M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z","M14 2v5a1 1 0 0 0 1 1h5","M10 9H8","M16 13H8","M16 17H8"] },
  "files": { paths: ["M15 2h-4a2 2 0 0 0-2 2v11a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2V8","M16.706 2.706A2.4 2.4 0 0 0 15 2v5a1 1 0 0 0 1 1h5a2.4 2.4 0 0 0-.706-1.706z","M5 7a2 2 0 0 0-2 2v11a2 2 0 0 0 2 2h8a2 2 0 0 0 1.732-1"] },
  "filter": { paths: ["M10 20a1 1 0 0 0 .553.895l2 1A1 1 0 0 0 14 21v-7a2 2 0 0 1 .517-1.341L21.74 4.67A1 1 0 0 0 21 3H3a1 1 0 0 0-.742 1.67l7.225 7.989A2 2 0 0 1 10 14z"] },
  "folder-open": { paths: ["m6 14 1.5-2.9A2 2 0 0 1 9.24 10H20a2 2 0 0 1 1.94 2.5l-1.54 6a2 2 0 0 1-1.95 1.5H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h3.9a2 2 0 0 1 1.69.9l.81 1.2a2 2 0 0 0 1.67.9H18a2 2 0 0 1 2 2v2"] },
  "folder-plus": { paths: ["M12 10v6","M9 13h6","M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z"] },
  "hand": { paths: ["M18 11V6a2 2 0 0 0-2-2a2 2 0 0 0-2 2","M14 10V4a2 2 0 0 0-2-2a2 2 0 0 0-2 2v2","M10 10.5V6a2 2 0 0 0-2-2a2 2 0 0 0-2 2v8","M18 8a2 2 0 1 1 4 0v6a8 8 0 0 1-8 8h-2c-2.8 0-4.5-.86-5.99-2.34l-3.6-3.6a2 2 0 0 1 2.83-2.82L7 15"] },
  "history": { paths: ["M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8","M3 3v5h5","M12 7v5l4 2"] },
  "image": { paths: ["M5 3H19A2 2 0 0 1 21 5V19A2 2 0 0 1 19 21H5A2 2 0 0 1 3 19V5A2 2 0 0 1 5 3Z","m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"], circles: [[9,9,2]] },
  "keyboard": { paths: ["M10 8h.01","M12 12h.01","M14 8h.01","M16 12h.01","M18 8h.01","M6 8h.01","M7 16h10","M8 12h.01","M4 4H20A2 2 0 0 1 22 6V18A2 2 0 0 1 20 20H4A2 2 0 0 1 2 18V6A2 2 0 0 1 4 4Z"] },
  "list-checks": { paths: ["M13 5h8","M13 12h8","M13 19h8","m3 17 2 2 4-4","m3 7 2 2 4-4"] },
  "loading": { paths: ["M21 12a9 9 0 1 1-6.219-8.56"] },
  "lock": { paths: ["M5 11H19A2 2 0 0 1 21 13V20A2 2 0 0 1 19 22H5A2 2 0 0 1 3 20V13A2 2 0 0 1 5 11Z","M7 11V7a5 5 0 0 1 10 0v4"] },
  "logout": { paths: ["m16 17 5-5-5-5","M21 12H9","M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"] },
  "map-pin": { paths: ["M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0"], circles: [[12,10,3]] },
  "maximize": { paths: ["M15 3h6v6","m21 3-7 7","m3 21 7-7","M9 21H3v-6"] },
  "maximize-2": { paths: ["M15 3h6v6","m21 3-7 7","m3 21 7-7","M9 21H3v-6"] },
  "message": { paths: ["M2.992 16.342a2 2 0 0 1 .094 1.167l-1.065 3.29a1 1 0 0 0 1.236 1.168l3.413-.998a2 2 0 0 1 1.099.092 10 10 0 1 0-4.777-4.719"] },
  "message-circle": { paths: ["M2.992 16.342a2 2 0 0 1 .094 1.167l-1.065 3.29a1 1 0 0 0 1.236 1.168l3.413-.998a2 2 0 0 1 1.099.092 10 10 0 1 0-4.777-4.719"] },
  "minimize": { paths: ["m14 10 7-7","M20 10h-6V4","m3 21 7-7","M4 14h6v6"] },
  "minimize-2": { paths: ["m14 10 7-7","M20 10h-6V4","m3 21 7-7","M4 14h6v6"] },
  "monitor": { paths: ["M4 3H20A2 2 0 0 1 22 5V15A2 2 0 0 1 20 17H4A2 2 0 0 1 2 15V5A2 2 0 0 1 4 3Z","M8 21L16 21","M12 17L12 21"] },
  "more": { paths: [], circles: [[12,12,1],[19,12,1],[5,12,1]] },
  "mouse-pointer-2": { paths: ["M4.037 4.688a.495.495 0 0 1 .651-.651l16 6.5a.5.5 0 0 1-.063.947l-6.124 1.58a2 2 0 0 0-1.438 1.435l-1.579 6.126a.5.5 0 0 1-.947.063z"] },
  "network": { paths: ["M17 16H21A1 1 0 0 1 22 17V21A1 1 0 0 1 21 22H17A1 1 0 0 1 16 21V17A1 1 0 0 1 17 16Z","M3 16H7A1 1 0 0 1 8 17V21A1 1 0 0 1 7 22H3A1 1 0 0 1 2 21V17A1 1 0 0 1 3 16Z","M10 2H14A1 1 0 0 1 15 3V7A1 1 0 0 1 14 8H10A1 1 0 0 1 9 7V3A1 1 0 0 1 10 2Z","M5 16v-3a1 1 0 0 1 1-1h12a1 1 0 0 1 1 1v3","M12 12V8"] },
  "panel-left-close": { paths: ["M5 3H19A2 2 0 0 1 21 5V19A2 2 0 0 1 19 21H5A2 2 0 0 1 3 19V5A2 2 0 0 1 5 3Z","M9 3v18","m16 15-3-3 3-3"] },
  "panel-left-open": { paths: ["M5 3H19A2 2 0 0 1 21 5V19A2 2 0 0 1 19 21H5A2 2 0 0 1 3 19V5A2 2 0 0 1 5 3Z","M9 3v18","m14 9 3 3-3 3"] },
  "pencil": { paths: ["M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z","m15 5 4 4"] },
  "pin": { paths: ["M12 17v5","M9 10.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V7a1 1 0 0 1 1-1 2 2 0 0 0 0-4H8a2 2 0 0 0 0 4 1 1 0 0 1 1 1z"] },
  "pin-filled": { paths: ["M12 17v5","M9 10.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V7a1 1 0 0 1 1-1 2 2 0 0 0 0-4H8a2 2 0 0 0 0 4 1 1 0 0 1 1 1z"], filled: true },
  "radar": { paths: ["M19.07 4.93A10 10 0 0 0 6.99 3.34","M4 6h.01","M2.29 9.62A10 10 0 1 0 21.31 8.35","M16.24 7.76A6 6 0 1 0 8.23 16.67","M12 18h.01","M17.99 11.66A6 6 0 0 1 15.77 16.67","m13.41 10.59 5.66-5.66"], circles: [[12,12,2]] },
  "refresh": { paths: ["M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8","M21 3v5h-5","M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16","M8 16H3v5"] },
  "retry": { paths: ["M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8","M3 3v5h5"] },
  "route": { paths: ["M9 5h8.5a1 1 0 010 7h-11a1 1 0 000 7H15"], circles: [[18,19,3],[6,5,3]] },
  "router": { paths: ["M4 14H20A2 2 0 0 1 22 16V20A2 2 0 0 1 20 22H4A2 2 0 0 1 2 20V16A2 2 0 0 1 4 14Z","M6.01 18H6","M10.01 18H10","M15 10v4","M17.84 7.17a4 4 0 0 0-5.66 0","M20.66 4.34a8 8 0 0 0-11.31 0"] },
  "server": { paths: ["M4 2H20A2 2 0 0 1 22 4V8A2 2 0 0 1 20 10H4A2 2 0 0 1 2 8V4A2 2 0 0 1 4 2Z","M4 14H20A2 2 0 0 1 22 16V20A2 2 0 0 1 20 22H4A2 2 0 0 1 2 20V16A2 2 0 0 1 4 14Z","M6 6L6.01 6","M6 18L6.01 18"] },
  "share-2": { paths: ["M8.59 13.51L15.42 17.49","M15.41 6.51L8.59 10.49"], circles: [[18,5,3],[6,12,3],[18,19,3]] },
  "sidebar": { paths: ["M5 3H19A2 2 0 0 1 21 5V19A2 2 0 0 1 19 21H5A2 2 0 0 1 3 19V5A2 2 0 0 1 5 3Z","M9 3v18"] },
  "smartphone": { paths: ["M8 2H16A2 2 0 0 1 18 4V20A2 2 0 0 1 16 22H8A2 2 0 0 1 6 20V4A2 2 0 0 1 8 2Z","M12 18h.01"] },
  "sparkle": { paths: ["M11.017 2.814a1 1 0 0 1 1.966 0l1.051 5.558a2 2 0 0 0 1.594 1.594l5.558 1.051a1 1 0 0 1 0 1.966l-5.558 1.051a2 2 0 0 0-1.594 1.594l-1.051 5.558a1 1 0 0 1-1.966 0l-1.051-5.558a2 2 0 0 0-1.594-1.594l-5.558-1.051a1 1 0 0 1 0-1.966l5.558-1.051a2 2 0 0 0 1.594-1.594z","M20 2v4","M22 4h-4"], circles: [[4,20,2]] },
  "square": { paths: ["M5 3H19A2 2 0 0 1 21 5V19A2 2 0 0 1 19 21H5A2 2 0 0 1 3 19V5A2 2 0 0 1 5 3Z"] },
  "star": { paths: ["M11.525 2.295a.53.53 0 0 1 .95 0l2.31 4.679a2.123 2.123 0 0 0 1.595 1.16l5.166.756a.53.53 0 0 1 .294.904l-3.736 3.638a2.123 2.123 0 0 0-.611 1.878l.882 5.14a.53.53 0 0 1-.771.56l-4.618-2.428a2.122 2.122 0 0 0-1.973 0L6.396 21.01a.53.53 0 0 1-.77-.56l.881-5.139a2.122 2.122 0 0 0-.611-1.879L2.16 9.795a.53.53 0 0 1 .294-.906l5.165-.755a2.122 2.122 0 0 0 1.597-1.16z"] },
  "stethoscope": { paths: ["M11 2v2","M5 2v2","M5 3H4a2 2 0 0 0-2 2v4a6 6 0 0 0 12 0V5a2 2 0 0 0-2-2h-1","M8 15a6 6 0 0 0 12 0v-3"], circles: [[20,10,2]] },
  "thumbs-down": { paths: ["M9 18.12 10 14H4.17a2 2 0 0 1-1.92-2.56l2.33-8A2 2 0 0 1 6.5 2H20a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-2.76a2 2 0 0 0-1.79 1.11L12 22a3.13 3.13 0 0 1-3-3.88Z","M17 14V2"] },
  "thumbs-up": { paths: ["M15 5.88 14 10h5.83a2 2 0 0 1 1.92 2.56l-2.33 8A2 2 0 0 1 17.5 22H4a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2h2.76a2 2 0 0 0 1.79-1.11L12 2a3.13 3.13 0 0 1 3 3.88Z","M7 10v12"] },
  "upload": { paths: ["M12 3v12","m17 8-5-5-5 5","M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"] },
  "user": { paths: ["M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"], circles: [[12,7,4]] },
  "wallet": { paths: ["M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1","M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-4"] },
  "wand-sparkles": { paths: ["m21.64 3.64-1.28-1.28a1.21 1.21 0 0 0-1.72 0L2.36 18.64a1.21 1.21 0 0 0 0 1.72l1.28 1.28a1.2 1.2 0 0 0 1.72 0L21.64 5.36a1.2 1.2 0 0 0 0-1.72","m14 7 3 3","M5 6v4","M19 14v4","M10 2v2","M7 8H3","M21 16h-4","M11 3H9"] },
  "warning": { paths: ["m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3","M12 9v4","M12 17h.01"] },
  "wifi-off": { paths: ["M12 20h.01","M8.5 16.429a5 5 0 0 1 7 0","M5 12.859a10 10 0 0 1 5.17-2.69","M19 12.859a10 10 0 0 0-2.007-1.523","M2 8.82a15 15 0 0 1 4.177-2.643","M22 8.82a15 15 0 0 0-11.288-3.764","m2 2 20 20"] },
  "wrench": { paths: ["M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.106-3.105c.32-.322.863-.22.983.218a6 6 0 0 1-8.259 7.057l-7.91 7.91a1 1 0 0 1-2.999-3l7.91-7.91a6 6 0 0 1 7.057-8.259c.438.12.54.662.219.984z"] },
  "zap": { paths: ["M15.914 4a1.5 1.5 0 00-2.474-1.561l-9 9A1.5 1.5 0 005.5 14h4.002a.5.5 0 01.471.666L8.086 20a1.5 1.5 0 002.475 1.56l9-9A1.5 1.5 0 0018.5 10h-3.997a.5.5 0 01-.472-.667z"] },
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
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 24 24" fill="${icon.filled ? "currentColor" : "none"}" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" ${accessibility}>${paths}${circles}</svg>`;
}
