/**
 * @file file-upload.ts
 * @author zhaoxiaowei
 * @date 2026/12/16
 * @responsibility 提供可点击、可拖放并把文件交给调用方的 Vue 文件选择控件。
 */
import { defineComponent, h, mergeProps, ref, useId } from "vue";

export const AxiomFileUpload = defineComponent({
  name: "AxiomFileUpload",
  inheritAttrs: false,
  props: {
    title: { type: String, default: "选择文件" },
    description: { type: String, default: "或拖放文件到此处" },
    id: String,
    accept: String,
    multiple: Boolean,
    disabled: Boolean,
  },
  emits: ["change", "files"],
  setup(props, { attrs, emit }) {
    const generated = useId();
    const inputId = props.id ?? generated;
    const dragging = ref(false);
    const drop = (event: DragEvent) => {
      event.preventDefault();
      dragging.value = false;
      const files = event.dataTransfer?.files;
      if (!props.disabled && files?.length) emit("files", files);
    };
    return () => h("label", mergeProps(attrs, {
      for: inputId,
      class: ["ax-file-upload", dragging.value && "ax-file-upload--dragging"],
      "data-dragging": dragging.value || undefined,
      onDragenter: (event: DragEvent) => { event.preventDefault(); if (!props.disabled) dragging.value = true; },
      onDragover: (event: DragEvent) => event.preventDefault(),
      onDragleave: (event: DragEvent) => { const node = event.currentTarget as HTMLElement; if (!node.contains(event.relatedTarget as Node | null)) dragging.value = false; },
      onDrop: drop,
    }), [
      h("input", {
        id: inputId,
        type: "file",
        class: "ax-sr-only",
        accept: props.accept,
        multiple: props.multiple,
        disabled: props.disabled,
        onChange: (event: Event) => emit("change", event),
      }),
      h("strong", props.title),
      h("span", props.description),
    ]);
  },
});
