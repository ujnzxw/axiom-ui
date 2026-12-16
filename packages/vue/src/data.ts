/**
 * @file data.ts
 * @author zhaoxiaowei
 * @date 2026/12/15
 * @responsibility Provide Vue-native dense data and layout primitives without a runtime UI framework dependency.
 */
import { defineComponent, h, mergeProps, type PropType, type VNode } from "vue";

type Align = "start" | "center" | "end";
export interface VueDataColumn<T extends Record<string, unknown> = Record<string, unknown>> {
  key: string;
  header: string;
  align?: Align;
  width?: string;
  cell?: (row: T, index: number) => string | number | VNode | null | undefined;
}

export const AxiomDataTable = defineComponent({
  name: "AxiomDataTable",
  inheritAttrs: false,
  props: {
    caption: { type: String, required: true },
    rows: { type: Array as PropType<Array<Record<string, unknown>>>, required: true },
    columns: { type: Array as PropType<Array<VueDataColumn>>, required: true },
    rowKey: { type: [String, Function] as PropType<string | ((row: Record<string, unknown>, index: number) => string)>, required: true },
    empty: { type: String, default: "暂无数据" },
    loading: Boolean,
    compact: Boolean,
  },
  setup(props, { attrs }) {
    const keyOf = (row: Record<string, unknown>, index: number) => typeof props.rowKey === "function" ? props.rowKey(row, index) : String(row[props.rowKey]);
    return () => h("div", mergeProps(attrs, { class: "ax-table-wrap" }), [
      h("table", { class: "ax-table" + (props.compact ? " ax-table--compact" : "") }, [
        h("caption", { class: "ax-sr-only" }, props.caption),
        h("thead", [h("tr", props.columns.map((column) => h("th", { key: column.key, scope: "col", style: { textAlign: column.align, width: column.width } }, column.header)))]),
        h("tbody", props.loading
          ? h("tr", [h("td", { colspan: props.columns.length, role: "status" }, "正在加载…")])
          : props.rows.length
            ? props.rows.map((row, index) => h("tr", { key: keyOf(row, index) }, props.columns.map((column) => h("td", { key: column.key, style: { textAlign: column.align } }, [column.cell ? column.cell(row, index) : String(row[column.key] ?? "")]))))
            : h("tr", [h("td", { colspan: props.columns.length, class: "ax-text-muted" }, props.empty)])),
      ]),
    ]);
  },
});

export const AxiomAppShell = defineComponent({
  name: "AxiomAppShell", inheritAttrs: false,
  setup(_, { slots, attrs }) { return () => h("div", mergeProps(attrs, { class: "ax-app-shell" }), slots.default?.()); },
});
export const AxiomSidebar = defineComponent({
  name: "AxiomSidebar", inheritAttrs: false,
  setup(_, { slots, attrs }) { return () => h("aside", mergeProps(attrs, { class: "ax-sidebar" }), slots.default?.()); },
});
export const AxiomHeader = defineComponent({
  name: "AxiomHeader", inheritAttrs: false,
  setup(_, { slots, attrs }) { return () => h("header", mergeProps(attrs, { class: "ax-header" }), slots.default?.()); },
});
export const AxiomToolbar = defineComponent({
  name: "AxiomToolbar", inheritAttrs: false,
  setup(_, { slots, attrs }) { return () => h("div", mergeProps(attrs, { class: "ax-toolbar", role: "toolbar" }), slots.default?.()); },
});
export const AxiomStatistic = defineComponent({
  name: "AxiomStatistic",
  props: { label: { type: String, required: true }, value: { type: [String, Number], required: true }, delta: String, trend: { type: String as PropType<"up" | "down" | "neutral">, default: "neutral" } },
  setup(props) {
    return () => h("div", { class: "ax-statistic" }, [
      h("span", { class: "ax-statistic__label" }, props.label),
      h("strong", { class: "ax-statistic__value" }, String(props.value)),
      props.delta ? h("span", { class: "ax-statistic__delta" + (props.trend === "up" ? " ax-statistic__delta--up" : props.trend === "down" ? " ax-statistic__delta--down" : "") }, props.delta) : null,
    ]);
  },
});
