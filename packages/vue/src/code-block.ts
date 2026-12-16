/**
 * @file code-block.ts
 * @author zhaoxiaowei
 * @date 2026/12/16
 * @responsibility 以文本形式展示代码，并提供带真实结果反馈的复制操作。
 */
import { defineComponent, h, ref } from "vue";

export const AxiomCodeBlock = defineComponent({
  name: "AxiomCodeBlock",
  props: { code: String, language: String, copyable: Boolean },
  setup(props, { slots }) {
    const copyState = ref<"idle" | "copied" | "failed">("idle");
    const copy = async () => {
      try {
        if (props.code === undefined || !navigator.clipboard?.writeText) throw new Error("Clipboard unavailable");
        await navigator.clipboard.writeText(props.code);
        copyState.value = "copied";
      } catch {
        copyState.value = "failed";
      }
    };
    return () => h("pre", { class: ["ax-code-block", props.copyable && "ax-code-block--copyable"], "data-language": props.language }, [
      h("code", props.code ?? slots.default?.()),
      props.copyable && props.code !== undefined ? h("button", { type: "button", class: "ax-code-copy", onClick: () => void copy() }, copyState.value === "copied" ? "已复制" : copyState.value === "failed" ? "复制失败" : "复制") : null,
      props.copyable ? h("span", { class: "ax-sr-only", role: "status", "aria-live": "polite" }, copyState.value === "copied" ? "代码已复制到剪贴板" : copyState.value === "failed" ? "复制失败，请手动选择代码" : "代码块") : null,
    ]);
  },
});
