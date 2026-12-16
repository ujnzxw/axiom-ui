/**
 * @file vue.ts
 * @author zhaoxiaowei
 * @date 2026/12/16
 * @responsibility Render optional Vue chart components from the same geometry and token contracts as React.
 */
import { cloneVNode, defineComponent, Fragment, h, ref, Text, useId, type PropType, type VNode } from "vue";
import {
  cartesianModel, chartColor, compactNumber, gaugeGeometry, heatmapColor, linearScale, niceScale, normalizeSeries, pieSegments, polarPoint, radarPolygon, resolveChartConfig,
  type CartesianProps, type ChartDatum, type ChartOptions, type HeatmapData, type RadarSeries, type ScatterDatum,
} from "./core.js";
export * from "./core.js";

export function ChartLegend(props: { items: readonly {label:string;color?:string}[]; colors?: readonly string[]; className?: string }) {
  if (!props.items.length) return null;
  return h("ul", { class: ["ax-chart__legend", props.className].filter(Boolean).join(" ") }, props.items.map((item, index) => h("li", { key: item.label + index, class: "ax-chart__legend-item" }, [h("span", { class: "ax-chart__legend-swatch", style: { background: chartColor(index, item.color, props.colors) } }), item.label])));
}
export const ChartTooltip = defineComponent({
  name: "AxiomChartTooltip",
  props: { visible: { type: Boolean as PropType<boolean | undefined>, default: undefined }, label: { type: String, required: true }, value: { type: [String, Number] as PropType<string | number>, required: true }, detail: String },
  setup(props, { slots }) {
    const active = ref(false); const open = () => props.visible ?? active.value; const id = "ax-chart-tooltip-" + useId();
    return () => {
      const children = slots.default?.() ?? [];
      const first = children[0];
      const canClone = children.length === 1 && first && first.type !== Fragment && first.type !== Text && typeof first.type !== "symbol";
      const describedBy = canClone && first.props ? (first.props["aria-describedby"] as string | undefined) : undefined;
      const trigger = canClone
        ? cloneVNode(first as VNode, { "aria-describedby": [describedBy, id].filter(Boolean).join(" ") })
        : h("span", { tabindex: 0, "aria-describedby": id }, children);
      return h("span", { class: "ax-chart-tooltip-anchor", onMouseenter: () => { active.value = true; }, onMouseleave: () => { active.value = false; }, onFocusin: () => { active.value = true; }, onFocusout: (event: FocusEvent) => { if (!(event.currentTarget as HTMLElement).contains(event.relatedTarget as Node | null)) active.value = false; } }, [trigger, open() ? h("span", { id, role: "tooltip", class: "ax-chart__tooltip" }, [h("strong", props.label), h("span", String(props.value)), props.detail ? h("span", " · " + props.detail) : null]) : null]);
    };
  },
});
export const ChartContainer = defineComponent({
  name: "AxiomChartContainer",
  props: { title: String, description: String, loading: Boolean, empty: Boolean, emptyText: { type: String, default: "暂无图表数据" }, className: String, height: Number, ariaLabel: String },
  setup(props, { slots }) {
    return () => h("figure", { class: ["ax-chart", props.className].filter(Boolean).join(" "), "aria-label": props.ariaLabel, style: props.height ? { "--ax-chart-height": props.height + "px" } : undefined }, [
      props.title || props.description ? h("figcaption", { class: "ax-chart__header" }, h("div", [props.title ? h("h3", { class: "ax-chart__title" }, props.title) : null, props.description ? h("p", { class: "ax-chart__description" }, props.description) : null])) : null,
      props.loading ? h("div", { class: "ax-chart__loading", role: "status" }, "正在加载图表…") : props.empty ? h("div", { class: "ax-chart__empty", role: "status" }, props.emptyText) : h("div", { class: "ax-chart__viewport" }, slots.default?.()),
      slots.legend?.(),
    ]);
  },
});
function svg(width: number, height: number, label: string, children: VNode[]) { return h("svg", { class: "ax-chart__svg", viewBox: "0 0 " + width + " " + height, role: "img", "aria-label": label, preserveAspectRatio: "xMidYMid meet" }, [h("title", label), ...children]); }
function frame(title: unknown, description: unknown, legend: VNode | undefined, className: string | undefined, empty: boolean, ariaLabel: string, content: VNode) { const attrs: Record<string, unknown> = { empty, ariaLabel }; if (typeof title === "string") attrs.title = title; if (typeof description === "string") attrs.description = description; if (className) attrs.className = className; return h(ChartContainer, attrs, { default: () => content, ...(legend ? { legend: () => legend } : {}) }); }
function cartesian(area: boolean, props: CartesianProps & { title?: unknown; description?: unknown }): VNode {
  const input = normalizeSeries(props.data, props.series);
  const config = resolveChartConfig({ ...(props.height ? { height: props.height } : {}), ...(props.config ?? {}) });
  const model = cartesianModel(input, { config, ...(props.colors ? { colors: props.colors } : {}), ...(props.smooth !== undefined ? { smooth: props.smooth } : {}), includeZero: true });
  const { bounds, ticks, xLabels } = model; const label = props.ariaLabel ?? (typeof props.title === "string" ? props.title : area ? "面积图" : "折线图");
  const parts: VNode[] = [];
  if (props.showGrid !== false) for (const tick of ticks) parts.push(h("line", { key: "g" + tick.value, class: "ax-chart__grid", x1: bounds.left, x2: bounds.right, y1: tick.position, y2: tick.position }));
  parts.push(h("line", { class: "ax-chart__axis", x1: bounds.left, x2: bounds.right, y1: bounds.bottom, y2: bounds.bottom }));
  for (const tick of ticks) parts.push(h("text", { key: "y" + tick.value, class: "ax-chart__tick", x: bounds.left - 8, y: tick.position + 4, "text-anchor": "end" }, tick.label));
  for (const tick of xLabels) parts.push(h("text", { key: "x" + tick.value, class: "ax-chart__tick", x: tick.position, y: bounds.bottom + 20, "text-anchor": "middle" }, tick.label));
  for (const entry of model.series) {
    const children: VNode[] = [];
    if (area && entry.area) children.push(h("path", { class: "ax-chart__area", d: entry.area, fill: entry.color }));
    children.push(h("path", { class: ["ax-chart__series", props.animate ? "ax-chart__series--reveal" : ""].filter(Boolean).join(" "), d: entry.line, stroke: entry.color }));
    if (props.showPoints !== false && model.series.length <= 3) for (const point of entry.points) children.push(h("circle", { key: point.index, class: "ax-chart__point ax-chart__mark", cx: point.x, cy: point.y, r: config.pointRadius, fill: entry.color, tabindex: 0, "aria-label": point.label + " " + (props.valueFormatter ?? compactNumber)(point.value) }, h("title", point.label + "：" + (props.valueFormatter ?? compactNumber)(point.value))));
    parts.push(h("g", { key: entry.name }, children));
  }
  const legend = model.series.length > 1 ? h(ChartLegend, { items: model.series.map((entry) => ({ label: entry.name, color: entry.color })) }) : undefined;
  return frame(props.title, props.description, legend, props.className, model.series.every((entry) => !entry.points.length), label, svg(config.width, config.height, label, parts));
}
export function LineChart(props: CartesianProps & { title?: unknown; description?: unknown }) { return cartesian(false, props); }
export const AxiomLineChart = LineChart;
export function AreaChart(props: CartesianProps & { title?: unknown; description?: unknown }) { return cartesian(true, props); }
export const AxiomAreaChart = AreaChart;

export function BarChart(props: CartesianProps & { title?: unknown; description?: unknown; legend?: unknown }): VNode {
  const input = normalizeSeries(props.data, props.series); const width = props.config?.width ?? 640; const height = props.height ?? props.config?.height ?? 280; const config = resolveChartConfig({ ...props.config, width, height }); const bounds = { left: config.padding.left, top: config.padding.top, width: width - config.padding.left - config.padding.right, height: height - config.padding.top - config.padding.bottom }; const bottom = bounds.top + bounds.height;
  const first = input[0]?.data ?? []; const scale = niceScale(input.flatMap((entry) => entry.data.map((datum) => datum.value)), config.tickCount, true); const yAt = (value: number) => linearScale(value, scale.min, scale.max, bottom, bounds.top); const band = bounds.width / Math.max(1, first.length); const groupWidth = Math.min(band * 0.72, input.length * config.barWidth + (input.length - 1) * 3); const barWidth = Math.max(2, (groupWidth - (input.length - 1) * 3) / Math.max(1, input.length)); const zero = yAt(0); const label = props.ariaLabel ?? (typeof props.title === "string" ? props.title : "柱状图"); const parts: VNode[] = [];
  for (const value of scale.ticks) { parts.push(h("line", { class: "ax-chart__grid", x1: bounds.left, x2: bounds.left + bounds.width, y1: yAt(value), y2: yAt(value) })); parts.push(h("text", { class: "ax-chart__tick", x: bounds.left - 8, y: yAt(value) + 4, "text-anchor": "end" }, compactNumber(value))); }
  first.forEach((datum, index) => parts.push(h("text", { class: "ax-chart__tick", x: bounds.left + band * (index + 0.5), y: bottom + 20, "text-anchor": "middle" }, datum.label)));
  input.forEach((entry, seriesIndex) => { const color = chartColor(seriesIndex, entry.color, props.colors); entry.data.forEach((datum, index) => { const vy = yAt(datum.value), x = bounds.left + band * index + (band - groupWidth) / 2 + seriesIndex * (barWidth + 3), y = Math.min(vy, zero), bh = Math.max(1, Math.abs(zero - vy)); parts.push(h("rect", { key: entry.name + index, class: "ax-chart__bar ax-chart__mark", x, y, width: barWidth, height: bh, fill: color, rx: Math.min(4, barWidth / 2), tabindex: 0, "aria-label": datum.label + " " + (props.valueFormatter ?? compactNumber)(datum.value) }, h("title", datum.label + "：" + (props.valueFormatter ?? compactNumber)(datum.value)))); }); });
  const legend = props.legend ?? (input.length > 1 ? h(ChartLegend, { items: input.map((entry, index) => ({ label: entry.name, color: chartColor(index, entry.color, props.colors) })) }) : undefined);
  return frame(props.title, props.description, legend as VNode | undefined, props.className, !input.some((entry) => entry.data.length), label, svg(width, height, label, parts));
}
export const AxiomBarChart = BarChart;

export function HorizontalBarChart(props: CartesianProps & { title?: unknown; description?: unknown; legend?: unknown }): VNode {
  const first = normalizeSeries(props.data, props.series)[0] ?? { name: "series", data: [] }; const width = props.config?.width ?? 640, height = props.height ?? props.config?.height ?? 280, config = resolveChartConfig({ ...props.config, width, height }); const left = Math.max(72, config.padding.left + 26); const bounds = { left, top: config.padding.top, width: width - left - config.padding.right, height: height - config.padding.top - config.padding.bottom }; const scale = niceScale([0, ...first.data.map((datum) => datum.value)], config.tickCount, true); const xAt = (value: number) => linearScale(value, scale.min, scale.max, left, left + bounds.width); const band = bounds.height / Math.max(1, first.data.length), barHeight = Math.min(28, band * 0.62); const label = props.ariaLabel ?? (typeof props.title === "string" ? props.title : "水平柱状图"); const parts: VNode[] = [];
  for (const value of scale.ticks) { parts.push(h("line", { class: "ax-chart__grid", x1: xAt(value), x2: xAt(value), y1: bounds.top, y2: bounds.top + bounds.height })); parts.push(h("text", { class: "ax-chart__tick", x: xAt(value), y: bounds.top + bounds.height + 20, "text-anchor": "middle" }, compactNumber(value))); }
  first.data.forEach((datum, index) => { const y = bounds.top + band * index + (band - barHeight) / 2, x = xAt(Math.min(0, datum.value)), bw = Math.max(1, Math.abs(xAt(datum.value) - x)); parts.push(h("g", [h("text", { class: "ax-chart__tick", x: left - 10, y: y + barHeight / 2 + 4, "text-anchor": "end" }, datum.label), h("rect", { class: "ax-chart__bar ax-chart__mark", x, y, width: bw, height: barHeight, rx: Math.min(4, barHeight / 2), fill: chartColor(index, datum.color, props.colors), tabindex: 0, "aria-label": datum.label + " " + (props.valueFormatter ?? compactNumber)(datum.value) }, h("title", datum.label + "：" + (props.valueFormatter ?? compactNumber)(datum.value)))])); });
  return frame(props.title, props.description, undefined, props.className, first.data.length === 0, label, svg(width, height, label, parts));
}
export const AxiomHorizontalBarChart = HorizontalBarChart;

interface TrendProps extends ChartOptions { values?: readonly number[]; data?: readonly ChartDatum[]; smooth?: number; showArea?: boolean; showLastPoint?: boolean; delta?: string; }
function trendSvg(props: TrendProps, mini = false): VNode { const values = props.values ? [...props.values].filter(Number.isFinite) : (props.data ?? []).map((datum) => datum.value).filter(Number.isFinite); const width = props.config?.width ?? (mini ? 180 : 220), height = props.height ?? props.config?.height ?? (mini ? 48 : 64), config = resolveChartConfig({ width, height, padding: { top: 6, right: 6, bottom: 6, left: 6 }, smooth: props.smooth ?? 0.18, ...props.config }); if (!values.length) return h("div", { class: "ax-chart__empty" }, "暂无趋势数据"); const model = cartesianModel([{ name: "trend", data: values.map((value, index) => ({ label: String(index + 1), value })) }], { config }); const path = model.series[0]?.line ?? ""; const pts = model.series[0]?.points ?? []; const last = pts.at(-1); const parts: VNode[] = []; if (props.showArea) parts.push(h("path", { class: "ax-chart__area", d: path + " L" + (last?.x ?? width) + " " + (height - config.padding.bottom) + " L" + (pts[0]?.x ?? 0) + " " + (height - config.padding.bottom) + " Z", fill: "var(--ax-accent-solid, #3e63dd)" })); parts.push(h("path", { class: ["ax-chart__series", props.animate ? "ax-chart__series--reveal" : ""].filter(Boolean).join(" "), d: path, stroke: "var(--ax-accent-solid, #3e63dd)" })); if (props.showLastPoint !== false && last) parts.push(h("circle", { class: "ax-chart__point", cx: last.x, cy: last.y, r: config.pointRadius, fill: "var(--ax-accent-solid, #3e63dd)" })); return svg(width, height, props.ariaLabel ?? "趋势图", parts); }
export function Sparkline(props: TrendProps) { return h("div", { class: ["ax-chart", props.className].filter(Boolean).join(" ") }, trendSvg(props)); }
export const AxiomSparkline = Sparkline;
export function MiniTrend(props: TrendProps) { return h("div", { class: ["ax-chart", props.className].filter(Boolean).join(" ") }, [trendSvg(props, true), props.delta ? h("span", { class: "ax-chart__tick" }, props.delta) : null]); }
export const AxiomMiniTrend = MiniTrend;

interface PieProps extends ChartOptions { data: readonly ChartDatum[]; title?: unknown; description?: unknown; innerRadius?: number; showLegend?: boolean; centerLabel?: string; ariaLabel?: string; }
function radial(props: PieProps, donut: boolean): VNode { const size = Math.min(props.config?.height ?? props.height ?? 280, 320), inner = donut ? props.innerRadius ?? size * 0.28 : props.innerRadius ?? 0, segments = pieSegments(props.data, { size, innerRadius: inner, ...(props.colors ? { colors: props.colors } : {}) }); const label = props.ariaLabel ?? (typeof props.title === "string" ? props.title : donut ? "环形图" : "饼图"); const parts: VNode[] = segments.map((segment) => h("path", { key: segment.label, class: "ax-chart__mark", d: segment.path, fill: segment.color, tabindex: 0, "aria-label": segment.label + " " + Math.round(segment.percent * 100) + "%" }, h("title", segment.label + "：" + Math.round(segment.percent * 100) + "%"))); if (donut && props.centerLabel) parts.push(h("text", { class: "ax-chart__tick", x: size / 2, y: size / 2 + 4, "text-anchor": "middle" }, props.centerLabel)); const legend = props.showLegend !== false ? h(ChartLegend, { items: segments.map((segment) => ({ label: segment.label + " " + Math.round(segment.percent * 100) + "%", color: segment.color })) }) : undefined; return frame(props.title, props.description, legend, props.className, segments.length === 0, label, svg(size, size, label, parts)); }
export function PieChart(props: PieProps) { return radial(props, false); } export const AxiomPieChart = PieChart;
export function DonutChart(props: PieProps) { return radial(props, true); } export const AxiomDonutChart = DonutChart;

export function ScatterChart(props: ChartOptions & { data: readonly ScatterDatum[]; title?: unknown; description?: unknown; xLabel?: string; yLabel?: string }): VNode {
  const width = props.config?.width ?? 640, height = props.height ?? props.config?.height ?? 280, config = resolveChartConfig({ ...props.config, width, height }); const bounds = { left: config.padding.left, top: config.padding.top, width: width - config.padding.left - config.padding.right, height: height - config.padding.top - config.padding.bottom }; const xs = niceScale(props.data.map((datum) => datum.x), config.tickCount, false), ys = niceScale(props.data.map((datum) => datum.y), config.tickCount, false); const xAt = (value: number) => linearScale(value, xs.min, xs.max, bounds.left, bounds.left + bounds.width), yAt = (value: number) => linearScale(value, ys.min, ys.max, bounds.top + bounds.height, bounds.top); const label = props.ariaLabel ?? (typeof props.title === "string" ? props.title : "散点图"); const parts: VNode[] = [];
  ys.ticks.forEach((value) => { parts.push(h("line", { class: "ax-chart__grid", x1: bounds.left, x2: bounds.left + bounds.width, y1: yAt(value), y2: yAt(value) }), h("text", { class: "ax-chart__tick", x: bounds.left - 8, y: yAt(value) + 4, "text-anchor": "end" }, compactNumber(value))); }); xs.ticks.forEach((value) => parts.push(h("text", { class: "ax-chart__tick", x: xAt(value), y: bounds.top + bounds.height + 20, "text-anchor": "middle" }, compactNumber(value)))); props.data.forEach((datum, index) => parts.push(h("circle", { key: index, class: "ax-chart__point ax-chart__mark", cx: xAt(datum.x), cy: yAt(datum.y), r: Math.max(4, config.pointRadius + 1), fill: chartColor(index, datum.color, props.colors), tabindex: 0, "aria-label": (datum.label ?? "数据点") + " " + datum.x + ", " + datum.y }, h("title", (datum.label ?? "数据点") + " (" + datum.x + ", " + datum.y + ")")))); return frame(props.title, props.description, undefined, props.className, props.data.length === 0, label, svg(width, height, label, parts));
}
export const AxiomScatterChart = ScatterChart;

export function RadarChart(props: ChartOptions & { axes: readonly string[]; series: readonly RadarSeries[]; title?: unknown; description?: unknown; max?: number }): VNode {
  const size = Math.min(props.config?.height ?? props.height ?? 320, 320), cx = size / 2, cy = size / 2 + 4, radius = size * 0.34, max = props.max ?? Math.max(1, ...props.series.flatMap((entry) => entry.values).filter(Number.isFinite)), label = props.ariaLabel ?? (typeof props.title === "string" ? props.title : "雷达图"); const parts: VNode[] = [];
  for (const ratio of [0.25, 0.5, 0.75, 1]) parts.push(h("path", { class: "ax-chart__grid", d: radarPolygon(props.axes.map(() => max * ratio), props.axes.length, cx, cy, radius, 0, max).path, fill: "none" }));
  props.axes.forEach((axis, index) => { const angle = -Math.PI / 2 + index * Math.PI * 2 / props.axes.length, end = polarPoint(cx, cy, radius, angle), text = polarPoint(cx, cy, radius + 18, angle); parts.push(h("g", [h("line", { class: "ax-chart__grid", x1: cx, y1: cy, x2: end.x, y2: end.y }), h("text", { class: "ax-chart__tick", x: text.x, y: text.y + 3, "text-anchor": "middle" }, axis)])); });
  props.series.forEach((entry, index) => { const color = chartColor(index, entry.color, props.colors), polygon = radarPolygon(entry.values, props.axes.length, cx, cy, radius, 0, max); parts.push(h("path", { key: entry.name, class: "ax-chart__mark", d: polygon.path, fill: color, "fill-opacity": 0.16, stroke: color, "stroke-width": 2, tabindex: 0, "aria-label": entry.name + " " + entry.values.join(", ") }, h("title", entry.name + "：" + entry.values.join(" / ")))); });
  const legend = props.series.length > 1 ? h(ChartLegend, { items: props.series.map((entry, index) => ({ label: entry.name, color: chartColor(index, entry.color, props.colors) })) }) : undefined;
  return frame(props.title, props.description, legend, props.className, props.axes.length < 3 || props.series.length === 0, label, svg(size, size, label, parts));
}
export const AxiomRadarChart = RadarChart;

export function Heatmap(props: ChartOptions & { data: HeatmapData; title?: unknown; description?: unknown; lowOpacity?: number; highOpacity?: number }): VNode {
  const width = props.config?.width ?? 640, height = props.height ?? props.config?.height ?? 280, left = 84, top = 26, right = 12, bottom = 34, cellW = Math.max(8, (width - left - right) / Math.max(1, props.data.columns.length)), cellH = Math.max(8, (height - top - bottom) / Math.max(1, props.data.rows.length)), min = Math.min(0, ...props.data.cells.map((cell) => cell.value)), max = Math.max(1, ...props.data.cells.map((cell) => cell.value)), label = props.ariaLabel ?? (typeof props.title === "string" ? props.title : "热力图"); const parts: VNode[] = [];
  props.data.columns.forEach((column, index) => parts.push(h("text", { class: "ax-chart__tick", x: left + cellW * (index + 0.5), y: top - 9, "text-anchor": "middle" }, column))); props.data.rows.forEach((row, index) => parts.push(h("text", { class: "ax-chart__tick", x: left - 8, y: top + cellH * (index + 0.5) + 4, "text-anchor": "end" }, row))); props.data.cells.filter((cell) => cell.row >= 0 && cell.row < props.data.rows.length && cell.column >= 0 && cell.column < props.data.columns.length && Number.isFinite(cell.value)).forEach((cell, index) => parts.push(h("rect", { key: index, class: "ax-chart__heatmap-cell ax-chart__mark", x: left + cell.column * cellW + 1, y: top + cell.row * cellH + 1, width: Math.max(1, cellW - 2), height: Math.max(1, cellH - 2), rx: 3, fill: "var(--ax-chart-1, var(--ax-accent-solid, #3e63dd))", "fill-opacity": heatmapColor(cell.value, min, max, props.lowOpacity, props.highOpacity), tabindex: 0, "aria-label": props.data.rows[cell.row] + " " + props.data.columns[cell.column] + " " + cell.value }, h("title", props.data.rows[cell.row] + " · " + props.data.columns[cell.column] + "：" + cell.value)))); return frame(props.title, props.description, undefined, props.className, props.data.cells.length === 0, label, svg(width, height, label, parts));
}
export const AxiomHeatmap = Heatmap;

export function Gauge(props: ChartOptions & { value: number; min?: number; max?: number; label?: string; unit?: string; title?: unknown; description?: unknown }): VNode {
  const size = Math.min(props.config?.height ?? props.height ?? 240, 280), min = props.min ?? 0, max = props.max ?? 100, geometry = gaugeGeometry(props.value, min, max, size), label = props.ariaLabel ?? (typeof props.title === "string" ? props.title : props.label ?? "仪表盘"), display = Number.isFinite(props.value) ? String(Math.round(props.value * 100) / 100) : "—"; const parts = [h("path", { d: geometry.track, fill: "var(--ax-chart-track, var(--ax-surface-muted, #f5f5f7))" }), h("path", { d: geometry.path || geometry.track, fill: "var(--ax-chart-1, var(--ax-accent-solid, #3e63dd))", opacity: geometry.percent === 0 ? 0 : 1 }), h("text", { class: "ax-chart__gauge-value", x: geometry.cx, y: geometry.cy + 8, "text-anchor": "middle" }, display + (props.unit ?? "")), h("text", { class: "ax-chart__gauge-caption", x: geometry.cx, y: geometry.cy + 30, "text-anchor": "middle" }, props.label ?? "当前值"), h("text", { class: "ax-chart__tick", x: geometry.cx - geometry.radius * 0.72, y: geometry.cy + geometry.radius * 0.3, "text-anchor": "middle" }, compactNumber(min)), h("text", { class: "ax-chart__tick", x: geometry.cx + geometry.radius * 0.72, y: geometry.cy + geometry.radius * 0.3, "text-anchor": "middle" }, compactNumber(max))]; const vnode = frame(props.title, props.description, undefined, ["ax-chart--gauge", props.className].filter(Boolean).join(" "), false, label, svg(size, size, label, parts)); return vnode;
}
export const AxiomGauge = Gauge;

export const AxiomChartLegend = ChartLegend;
export const AxiomChartContainer = ChartContainer;
export const AxiomChartTooltip = ChartTooltip;

