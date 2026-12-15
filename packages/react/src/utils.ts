/**
 * @file utils.ts
 * @author zhaoxiaowei
 * @date 2026/12/15
 * @responsibility Keep tiny class composition and native prop helpers in one place.
 */
export function cx(...parts: Array<string | false | null | undefined>): string {
  return parts.filter(Boolean).join(" ");
}

export type Tone = "neutral" | "brand" | "success" | "warning" | "danger" | "info" | "accent";
export type ControlSize = "xs" | "sm" | "md" | "lg";
