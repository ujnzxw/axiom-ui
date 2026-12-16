/** @file types.ts @author zhaoxiaowei @date 2026/12/16 @responsibility Define the closed Axiom icon vocabulary and trusted SVG geometry contract. */
export type AxiomIconName =
  | "plus" | "minus" | "x" | "check" | "chevron-down" | "chevron-right" | "chevron-left"
  | "arrow-up" | "arrow-right" | "search" | "settings" | "settings-2" | "menu" | "panel-left" | "panel-right"
  | "command" | "copy" | "external-link" | "refresh-cw" | "alert-circle" | "alert-triangle" | "info"
  | "circle-check" | "loader" | "file" | "folder" | "paperclip" | "send" | "stop" | "orbit" | "terminal"
  | "database" | "brain" | "shield-check" | "shield-alert" | "clock" | "trash" | "edit" | "more-horizontal" | "eye" | "download"
  | "wifi" | "ticket" | "activity" | "book-open" | "layers" | "undo" | "cloud-offline" | "component" | "sparkles"
  | "arrow-up-right" | "arrow-left" | "table" | "bell" | "compass" | "moon" | "sun" | "archive" | "arrow-down"
  | "arrow-left-right" | "book" | "bot" | "boxes" | "cable" | "calendar" | "chart-line"
  | "chart-no-axes-combined" | "circle-help" | "circle-minus" | "circle-x" | "close" | "cpu" | "eye-off"
  | "file-check" | "file-diff" | "file-text" | "files" | "filter" | "folder-open" | "folder-plus" | "hand" | "history"
  | "image" | "keyboard" | "list-checks" | "loading" | "lock" | "logout" | "map-pin" | "maximize" | "maximize-2"
  | "message" | "message-circle" | "minimize" | "minimize-2" | "monitor" | "more" | "mouse-pointer-2" | "network"
  | "panel-left-close" | "panel-left-open" | "pencil" | "pin" | "pin-filled" | "radar" | "refresh" | "retry" | "route"
  | "router" | "server" | "share-2" | "sidebar" | "smartphone" | "sparkle" | "square" | "star" | "stethoscope"
  | "thumbs-down" | "thumbs-up" | "upload" | "user" | "wallet" | "wand-sparkles" | "warning" | "wifi-off" | "wrench" | "zap";

export interface AxiomIconDefinition {
  readonly paths: readonly string[];
  readonly circles?: readonly (readonly [number, number, number])[];
  readonly filled?: boolean;
}
