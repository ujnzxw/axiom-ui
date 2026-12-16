/**
 * @file react.tsx
 * @author zhaoxiaowei
 * @date 2026/12/16
 * @responsibility Render optional React chart components as accessible responsive SVG with chart-token defaults.
 */
import { Children, cloneElement, Fragment, isValidElement, useId, useState, type CSSProperties, type ReactElement, type ReactNode } from "react";
import {
  cartesianModel, chartColor, compactNumber, gaugeGeometry, heatmapColor, normalizeSeries, pieSegments, polarPoint, radarPolygon, resolveChartConfig, linearScale, niceScale,
  type CartesianProps, type ChartDatum, type ChartOptions, type HeatmapData, type RadarSeries, type ScatterDatum,
} from "./core.js";

export * from "./core.js";

export interface ChartLegendItem { readonly label: string; readonly color?: string; }
export function ChartLegend({ items, colors, className }: { items: readonly ChartLegendItem[]; colors?: readonly string[] | undefined; className?: string | undefined }) {
  if (!items.length) return null;
  return <ul className={["ax-chart__legend", className].filter(Boolean).join(" ")}>{items.map((item, index) => <li key={item.label + index} className="ax-chart__legend-item"><span className="ax-chart__legend-swatch" style={{ background: chartColor(index, item.color, colors) }} />{item.label}</li>)}</ul>;
}

export interface ChartTooltipProps { readonly visible?: boolean | undefined; readonly label: string; readonly value: ReactNode; readonly detail?: ReactNode; readonly children: ReactNode; readonly className?: string | undefined; }
/** Controlled or hover/focus-triggered chart detail bubble; content is rendered as text or trusted nodes. */
export function ChartTooltip({ visible, label, value, detail, children, className }: ChartTooltipProps) {
  const [active, setActive] = useState(false);
  const id = useId();
  const open = visible ?? active;
  const items = Children.toArray(children);
  const first = items[0];
  const trigger = isValidElement<{ "aria-describedby"?: string }>(first) && first.type !== Fragment
    ? cloneElement(first as ReactElement<{ "aria-describedby"?: string }>, { "aria-describedby": [first.props["aria-describedby"], id].filter(Boolean).join(" ") })
    : <span tabIndex={0} aria-describedby={id}>{children}</span>;
  return <span className={["ax-chart-tooltip-anchor", className].filter(Boolean).join(" ")} onMouseEnter={() => setActive(true)} onMouseLeave={() => setActive(false)} onFocus={() => setActive(true)} onBlur={(event) => { if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setActive(false); }}>{trigger}{open ? <span id={id} role="tooltip" className="ax-chart__tooltip"><strong>{label}</strong><span>{value}</span>{detail ? <span> · {detail}</span> : null}</span> : null}</span>;
}

export interface ChartContainerProps extends ChartOptions { readonly title?: ReactNode; readonly description?: ReactNode; readonly children: ReactNode; readonly legend?: ReactNode; readonly loading?: boolean | undefined; readonly empty?: boolean | undefined; readonly emptyText?: string | undefined; }
/** Shared chart frame providing title, loading, empty and legend regions. */
export function ChartContainer({ title, description, children, legend, loading, empty, emptyText = "暂无图表数据", className, height, ariaLabel }: ChartContainerProps) {
  return <figure className={["ax-chart", className].filter(Boolean).join(" ")} aria-label={ariaLabel} style={height ? ({ "--ax-chart-height": height + "px" } as CSSProperties) : undefined}>{title || description ? <figcaption className="ax-chart__header"><div>{title ? <h3 className="ax-chart__title">{title}</h3> : null}{description ? <p className="ax-chart__description">{description}</p> : null}</div></figcaption> : null}{loading ? <div className="ax-chart__loading" role="status">正在加载图表…</div> : empty ? <div className="ax-chart__empty" role="status">{emptyText}</div> : <div className="ax-chart__viewport">{children}</div>}{legend}</figure>;
}

function Svg({ width, height, label, children, className }: { width: number; height: number; label: string; children: ReactNode; className?: string | undefined }) {
  return <svg className={["ax-chart__svg", className].filter(Boolean).join(" ")} viewBox={"0 0 " + width + " " + height} role="img" aria-label={label} preserveAspectRatio="xMidYMid meet"><title>{label}</title>{children}</svg>;
}

function CartesianFrame({ area, data, series, config, colors, smooth, showGrid = true, showPoints, valueFormatter = compactNumber, animate = false, className, height, ariaLabel, title, description, legend }: CartesianProps & { area?: boolean | undefined; title?: ReactNode; description?: ReactNode; legend?: ReactNode }) {
  const allSeries = normalizeSeries(data, series);
  const model = cartesianModel(allSeries, { config: { ...(height ? { height } : {}), ...(config ?? {}) }, colors, smooth, includeZero: true });
  const { bounds, ticks, xLabels, config: resolved } = model;
  const empty = model.series.every((entry) => entry.points.length === 0);
  const label = ariaLabel ?? (typeof title === "string" ? title : area ? "面积图" : "折线图");
  const seriesLegend = legend ?? (model.series.length > 1 ? <ChartLegend items={model.series.map((entry) => ({ label: entry.name, color: entry.color }))} /> : undefined);
  return <ChartFrame title={title} description={description} legend={seriesLegend} className={className} empty={empty} ariaLabel={label}>
    <Svg width={resolved.width} height={resolved.height} label={label}>
      {showGrid ? ticks.map((tick) => <line key={"g" + tick.value} className="ax-chart__grid" x1={bounds.left} x2={bounds.right} y1={tick.position} y2={tick.position} />) : null}
      <line className="ax-chart__axis" x1={bounds.left} x2={bounds.right} y1={bounds.bottom} y2={bounds.bottom} />
      {ticks.map((tick) => <text key={"y" + tick.value} className="ax-chart__tick" x={bounds.left - 8} y={tick.position + 4} textAnchor="end">{tick.label}</text>)}
      {xLabels.map((tick) => <text key={"x" + tick.value} className="ax-chart__tick" x={tick.position} y={bounds.bottom + 20} textAnchor="middle">{tick.label}</text>)}
      {model.series.map((entry) => <g key={entry.name}>{area && entry.area ? <path className="ax-chart__area" d={entry.area} fill={entry.color} /> : null}<path className={["ax-chart__series", animate ? "ax-chart__series--reveal" : ""].filter(Boolean).join(" ")} d={entry.line} stroke={entry.color} />{showPoints !== false && model.series.length <= 3 ? entry.points.map((point) => <circle key={point.index} className="ax-chart__point ax-chart__mark" cx={point.x} cy={point.y} r={resolved.pointRadius} fill={entry.color} tabIndex={0} aria-label={point.label + " " + valueFormatter(point.value)}><title>{point.label + "：" + valueFormatter(point.value)}</title></circle>) : null}</g>)}
    </Svg>
  </ChartFrame>;
}

function ChartFrame({ title, description, legend, className, empty, ariaLabel, children }: { title?: ReactNode; description?: ReactNode; legend?: ReactNode; className?: string | undefined; empty?: boolean | undefined; ariaLabel?: string | undefined; children: ReactNode }) {
  return <ChartContainer title={title} description={description} legend={legend} className={className} ariaLabel={ariaLabel} empty={empty}>{children}</ChartContainer>;
}

export interface NamedChartProps extends CartesianProps { readonly title?: ReactNode; readonly description?: ReactNode; readonly legend?: ReactNode; }
export function LineChart(props: NamedChartProps) { return <CartesianFrame {...props} />; }
export function AreaChart(props: NamedChartProps) { return <CartesianFrame {...props} area />; }

export function BarChart(props: NamedChartProps) {
  const allSeries = normalizeSeries(props.data, props.series);
  const hasData = allSeries.some((entry) => entry.data.length > 0);
  const firstData = allSeries[0]?.data ?? [];
  const options = { ...(props.height ? { height: props.height } : {}), ...(props.config ?? {}) };
  const width = props.config?.width ?? 640, height = options.height ?? 280;
  const config = resolveChartConfig({ ...options, width });
  const bounds = { left: config.padding.left, top: config.padding.top, width: Math.max(1, width - config.padding.left - config.padding.right), height: Math.max(1, height - config.padding.top - config.padding.bottom) };
  const bottom = bounds.top + bounds.height;
  const allValues = allSeries.flatMap((entry) => entry.data.map((datum) => datum.value));
  const scale = niceScale(allValues, config.tickCount, true);
  const yAt = (value: number) => linearScale(value, scale.min, scale.max, bottom, bounds.top);
  const band = bounds.width / Math.max(1, firstData.length);
  const gap = 3;
  const groupWidth = Math.min(band * 0.72, allSeries.length * config.barWidth + (allSeries.length - 1) * gap);
  const barWidth = Math.max(2, (groupWidth - (allSeries.length - 1) * gap) / Math.max(1, allSeries.length));
  const zero = yAt(0);
  const label = props.ariaLabel ?? (typeof props.title === "string" ? props.title : "柱状图");
  const legend = props.legend ?? (allSeries.length > 1 ? <ChartLegend items={allSeries.map((entry, index) => ({ label: entry.name, color: chartColor(index, entry.color, props.colors) }))} /> : undefined);
  return <ChartContainer title={props.title} description={props.description} legend={legend} className={props.className} empty={!hasData} ariaLabel={label}><Svg width={width} height={height} label={label}>
    {scale.ticks.map((value) => <line key={"g" + value} className="ax-chart__grid" x1={bounds.left} x2={bounds.left + bounds.width} y1={yAt(value)} y2={yAt(value)} />)}
    {scale.ticks.map((value) => <text key={"t" + value} className="ax-chart__tick" x={bounds.left - 8} y={yAt(value) + 4} textAnchor="end">{compactNumber(value)}</text>)}
    {firstData.map((datum, index) => <text key={"x" + index} className="ax-chart__tick" x={bounds.left + band * (index + 0.5)} y={bottom + 20} textAnchor="middle">{datum.label}</text>)}
    {allSeries.flatMap((entry, seriesIndex) => { const color = chartColor(seriesIndex, entry.color, props.colors); return entry.data.map((datum, index) => { const valueY = yAt(datum.value); const x = bounds.left + band * index + (band - groupWidth) / 2 + seriesIndex * (barWidth + gap); const y = Math.min(valueY, zero); const h = Math.max(1, Math.abs(zero - valueY)); return <rect key={entry.name + index} className="ax-chart__bar ax-chart__mark" x={x} y={y} width={barWidth} height={h} fill={color} rx={Math.min(4, barWidth / 2)} tabIndex={0} aria-label={datum.label + " " + (props.valueFormatter ?? compactNumber)(datum.value)}><title>{datum.label + "：" + (props.valueFormatter ?? compactNumber)(datum.value)}</title></rect>; }); })}
  </Svg></ChartContainer>;
}

export function HorizontalBarChart(props: NamedChartProps) {
  const first = normalizeSeries(props.data, props.series)[0] ?? { name: "series", data: [] };
  const options = { ...(props.height ? { height: props.height } : {}), ...(props.config ?? {}) };
  const width = props.config?.width ?? 640, height = options.height ?? 280;
  const config = resolveChartConfig({ ...options, width });
  const bounds = { left: Math.max(72, config.padding.left + 26), top: config.padding.top, width: Math.max(1, width - Math.max(72, config.padding.left + 26) - config.padding.right), height: Math.max(1, height - config.padding.top - config.padding.bottom) };
  const data = first.data;
  const max = Math.max(0, ...data.map((datum) => datum.value));
  const scale = niceScale([0, max], config.tickCount, true);
  const xAt = (value: number) => linearScale(value, scale.min, scale.max, bounds.left, bounds.left + bounds.width);
  const band = bounds.height / Math.max(1, data.length);
  const barHeight = Math.min(28, band * 0.62);
  const label = props.ariaLabel ?? (typeof props.title === "string" ? props.title : "水平柱状图");
  return <ChartContainer title={props.title} description={props.description} className={props.className} empty={data.length === 0} ariaLabel={label}><Svg width={width} height={height} label={label}>
    {scale.ticks.map((value) => <line key={"g" + value} className="ax-chart__grid" x1={xAt(value)} x2={xAt(value)} y1={bounds.top} y2={bounds.top + bounds.height} />)}
    {scale.ticks.map((value) => <text key={"t" + value} className="ax-chart__tick" x={xAt(value)} y={bounds.top + bounds.height + 20} textAnchor="middle">{compactNumber(value)}</text>)}
    {data.map((datum, index) => { const y = bounds.top + band * index + (band - barHeight) / 2; const x = xAt(Math.min(0, datum.value)); const w = Math.max(1, Math.abs(xAt(datum.value) - x)); return <g key={datum.label}><text className="ax-chart__tick" x={bounds.left - 10} y={y + barHeight / 2 + 4} textAnchor="end">{datum.label}</text><rect className="ax-chart__bar ax-chart__mark" x={x} y={y} width={w} height={barHeight} rx={Math.min(4, barHeight / 2)} fill={chartColor(index, datum.color, props.colors)} tabIndex={0} aria-label={datum.label + " " + (props.valueFormatter ?? compactNumber)(datum.value)}><title>{datum.label + "：" + (props.valueFormatter ?? compactNumber)(datum.value)}</title></rect></g>; })}
  </Svg></ChartContainer>;
}

export interface TrendProps extends ChartOptions { readonly values?: readonly number[] | undefined; readonly data?: readonly ChartDatum[] | undefined; readonly smooth?: number | undefined; readonly showArea?: boolean | undefined; readonly showLastPoint?: boolean | undefined; readonly delta?: string | undefined; }
function trendValues(props: TrendProps): number[] { return props.values ? [...props.values].filter(Number.isFinite) : (props.data ?? []).map((datum) => datum.value).filter(Number.isFinite); }
function TrendSvg({ props, mini }: { props: TrendProps; mini?: boolean }) {
  const values = trendValues(props);
  const width = props.config?.width ?? (mini ? 180 : 220), height = props.height ?? props.config?.height ?? (mini ? 48 : 64);
  const config = resolveChartConfig({ width, height, padding: { top: 6, right: 6, bottom: 6, left: 6 }, smooth: props.smooth ?? 0.18, ...(props.config ?? {}) });
  if (!values.length) return <div className="ax-chart__empty">暂无趋势数据</div>;
  const scale = niceScale(values, 2, false);
  const xAt = (index: number) => values.length <= 1 ? width / 2 : linearScale(index, 0, values.length - 1, config.padding.left, width - config.padding.right);
  const yAt = (value: number) => linearScale(value, scale.min, scale.max, height - config.padding.bottom, config.padding.top);
  const points = values.map((value, index) => ({ x: xAt(index), y: yAt(value) }));
  const model = cartesianModel([{ name: "trend", data: values.map((value, index) => ({ label: String(index + 1), value })) }], { config });
  const path = model.series[0]?.line ?? "";
  const area = path + " L" + (points.at(-1)?.x ?? width) + " " + (height - config.padding.bottom) + " L" + (points[0]?.x ?? 0) + " " + (height - config.padding.bottom) + " Z";
  const last = points.at(-1)!;
  return <svg className="ax-chart__svg" viewBox={"0 0 " + width + " " + height} role="img" aria-label={props.ariaLabel ?? "趋势图"}><title>{props.ariaLabel ?? "趋势图"}</title>{props.showArea ? <path className="ax-chart__area" d={area} fill="var(--ax-accent-solid, #3e63dd)" /> : null}<path className={["ax-chart__series", props.animate ? "ax-chart__series--reveal" : ""].filter(Boolean).join(" ")} d={path} stroke="var(--ax-accent-solid, #3e63dd)" />{props.showLastPoint !== false ? <circle className="ax-chart__point" cx={last.x} cy={last.y} r={config.pointRadius} fill="var(--ax-accent-solid, #3e63dd)" /> : null}</svg>;
}
export function Sparkline(props: TrendProps) { return <div className={["ax-chart", props.className].filter(Boolean).join(" ")}><TrendSvg props={props} /></div>; }
export function MiniTrend(props: TrendProps) { return <div className={["ax-chart", props.className].filter(Boolean).join(" ")}><TrendSvg props={props} mini />{props.delta ? <span className="ax-chart__tick">{props.delta}</span> : null}</div>; }

export interface PieChartProps extends ChartOptions { readonly data: readonly ChartDatum[]; readonly title?: ReactNode; readonly description?: ReactNode; readonly innerRadius?: number; readonly showLegend?: boolean; readonly centerLabel?: ReactNode; }
function RadialChart({ donut, ...props }: PieChartProps & { donut?: boolean }) {
  const size = Math.min(props.config?.height ?? props.height ?? 280, 320);
  const inner = donut ? props.innerRadius ?? size * 0.28 : props.innerRadius ?? 0;
  const segments = pieSegments(props.data, { size, innerRadius: inner, ...(props.colors ? { colors: props.colors } : {}) });
  const label = props.ariaLabel ?? (typeof props.title === "string" ? props.title : donut ? "环形图" : "饼图");
  const legend = props.showLegend !== false ? <ChartLegend items={segments.map((segment) => ({ label: segment.label + " " + Math.round(segment.percent * 100) + "%", color: segment.color }))} /> : undefined;
  return <ChartContainer title={props.title} description={props.description} legend={legend} className={props.className} empty={segments.length === 0} ariaLabel={label}><Svg width={size} height={size} label={label}>{segments.map((segment) => <path key={segment.label} className="ax-chart__mark" d={segment.path} fill={segment.color} tabIndex={0} aria-label={segment.label + " " + Math.round(segment.percent * 100) + "%"}><title>{segment.label + "：" + props.data.find((datum) => datum.label === segment.label)?.value + " (" + Math.round(segment.percent * 100) + "%)"}</title></path>)}{donut && props.centerLabel ? <text className="ax-chart__tick" x={size / 2} y={size / 2 + 4} textAnchor="middle">{props.centerLabel}</text> : null}</Svg></ChartContainer>;
}
export function PieChart(props: PieChartProps) { return <RadialChart {...props} />; }
export function DonutChart(props: PieChartProps) { return <RadialChart {...props} donut />; }

export interface ScatterChartProps extends ChartOptions { readonly data: readonly ScatterDatum[]; readonly title?: ReactNode; readonly description?: ReactNode; readonly xLabel?: string; readonly yLabel?: string; }
export function ScatterChart(props: ScatterChartProps) {
  const options = { ...(props.height ? { height: props.height } : {}), ...(props.config ?? {}) };
  const width = props.config?.width ?? 640, height = options.height ?? 280;
  const config = resolveChartConfig({ ...options, width });
  const bounds = { left: config.padding.left, top: config.padding.top, width: Math.max(1, width - config.padding.left - config.padding.right), height: Math.max(1, height - config.padding.top - config.padding.bottom) };
  const xScale = niceScale(props.data.map((datum) => datum.x), config.tickCount, false);
  const yScale = niceScale(props.data.map((datum) => datum.y), config.tickCount, false);
  const xAt = (value: number) => linearScale(value, xScale.min, xScale.max, bounds.left, bounds.left + bounds.width);
  const yAt = (value: number) => linearScale(value, yScale.min, yScale.max, bounds.top + bounds.height, bounds.top);
  const label = props.ariaLabel ?? (typeof props.title === "string" ? props.title : "散点图");
  return <ChartContainer title={props.title} description={props.description} className={props.className} empty={props.data.length === 0} ariaLabel={label}><Svg width={width} height={height} label={label}>{yScale.ticks.map((value) => <g key={"y" + value}><line className="ax-chart__grid" x1={bounds.left} x2={bounds.left + bounds.width} y1={yAt(value)} y2={yAt(value)} /><text className="ax-chart__tick" x={bounds.left - 8} y={yAt(value) + 4} textAnchor="end">{compactNumber(value)}</text></g>)}{xScale.ticks.map((value) => <text key={"x" + value} className="ax-chart__tick" x={xAt(value)} y={bounds.top + bounds.height + 20} textAnchor="middle">{compactNumber(value)}</text>)}{props.xLabel ? <text className="ax-chart__tick" x={bounds.left + bounds.width / 2} y={height - 2} textAnchor="middle">{props.xLabel}</text> : null}{props.yLabel ? <text className="ax-chart__tick" transform={"rotate(-90) " + 12 + " " + (bounds.top + bounds.height / 2)} x={12} y={bounds.top + bounds.height / 2} textAnchor="middle">{props.yLabel}</text> : null}{props.data.map((datum, index) => <circle key={index} className="ax-chart__point ax-chart__mark" cx={xAt(datum.x)} cy={yAt(datum.y)} r={Math.max(4, config.pointRadius + 1)} fill={chartColor(index, datum.color, props.colors)} tabIndex={0} aria-label={(datum.label ?? "数据点") + " " + datum.x + ", " + datum.y}><title>{(datum.label ?? "数据点") + " (" + datum.x + ", " + datum.y + ")"}</title></circle>)}</Svg></ChartContainer>;
}

export interface RadarChartProps extends ChartOptions { readonly axes: readonly string[]; readonly series: readonly RadarSeries[]; readonly title?: ReactNode; readonly description?: ReactNode; readonly max?: number; }
export function RadarChart(props: RadarChartProps) {
  const size = Math.min(props.config?.height ?? props.height ?? 320, 320);
  const cx = size / 2, cy = size / 2 + 4, radius = size * 0.34;
  const max = props.max ?? Math.max(1, ...props.series.flatMap((entry) => entry.values).filter(Number.isFinite));
  const label = props.ariaLabel ?? (typeof props.title === "string" ? props.title : "雷达图");
  const legend = props.series.length > 1 ? <ChartLegend items={props.series.map((entry, index) => ({ label: entry.name, color: chartColor(index, entry.color, props.colors) }))} /> : undefined;
  return <ChartContainer title={props.title} description={props.description} legend={legend} className={props.className} empty={props.axes.length < 3 || props.series.length === 0} ariaLabel={label}><Svg width={size} height={size} label={label}>{[0.25, 0.5, 0.75, 1].map((ratio) => { const ring = radarPolygon(props.axes.map(() => max * ratio), props.axes.length, cx, cy, radius, 0, max); return <path key={ratio} className="ax-chart__grid" d={ring.path} fill="none" />; })}{props.axes.map((axis, index) => { const end = polarPoint(cx, cy, radius, -Math.PI / 2 + index * Math.PI * 2 / props.axes.length); const text = polarPoint(cx, cy, radius + 18, -Math.PI / 2 + index * Math.PI * 2 / props.axes.length); return <g key={axis}><line className="ax-chart__grid" x1={cx} y1={cy} x2={end.x} y2={end.y} /><text className="ax-chart__tick" x={text.x} y={text.y + 3} textAnchor="middle">{axis}</text></g>; })}{props.series.map((entry, index) => { const color = chartColor(index, entry.color, props.colors); const polygon = radarPolygon(entry.values, props.axes.length, cx, cy, radius, 0, max); return <path key={entry.name} className="ax-chart__mark" d={polygon.path} fill={color} fillOpacity={0.16} stroke={color} strokeWidth={2} tabIndex={0} aria-label={entry.name + " " + entry.values.join(", ")}><title>{entry.name + "：" + entry.values.join(" / ")}</title></path>; })}</Svg></ChartContainer>;
}

export interface HeatmapProps extends ChartOptions { readonly data: HeatmapData; readonly title?: ReactNode; readonly description?: ReactNode; readonly lowOpacity?: number; readonly highOpacity?: number; }
export function Heatmap(props: HeatmapProps) {
  const width = props.config?.width ?? 640, height = props.height ?? props.config?.height ?? 280;
  const left = 84, top = 26, right = 12, bottom = 34;
  const cellW = Math.max(8, (width - left - right) / Math.max(1, props.data.columns.length));
  const cellH = Math.max(8, (height - top - bottom) / Math.max(1, props.data.rows.length));
  const min = Math.min(0, ...props.data.cells.map((cell) => cell.value)), max = Math.max(1, ...props.data.cells.map((cell) => cell.value));
  const label = props.ariaLabel ?? (typeof props.title === "string" ? props.title : "热力图");
  return <ChartContainer title={props.title} description={props.description} className={["ax-chart--heatmap", props.className].filter(Boolean).join(" ")} empty={props.data.cells.length === 0} ariaLabel={label}><Svg width={width} height={height} label={label}>{props.data.columns.map((column, index) => <text key={column + index} className="ax-chart__tick" x={left + cellW * (index + 0.5)} y={top - 9} textAnchor="middle">{column}</text>)}{props.data.rows.map((row, index) => <text key={row + index} className="ax-chart__tick" x={left - 8} y={top + cellH * (index + 0.5) + 4} textAnchor="end">{row}</text>)}{props.data.cells.filter((cell) => cell.row >= 0 && cell.row < props.data.rows.length && cell.column >= 0 && cell.column < props.data.columns.length && Number.isFinite(cell.value)).map((cell, index) => <rect key={index} className="ax-chart__heatmap-cell ax-chart__mark" x={left + cell.column * cellW + 1} y={top + cell.row * cellH + 1} width={Math.max(1, cellW - 2)} height={Math.max(1, cellH - 2)} rx={3} fill="var(--ax-chart-1, var(--ax-accent-solid, #3e63dd))" fillOpacity={heatmapColor(cell.value, min, max, props.lowOpacity, props.highOpacity)} tabIndex={0} aria-label={props.data.rows[cell.row] + " " + props.data.columns[cell.column] + " " + cell.value}><title>{props.data.rows[cell.row] + " · " + props.data.columns[cell.column] + "：" + cell.value}</title></rect>)}</Svg></ChartContainer>;
}

export interface GaugeProps extends ChartOptions { readonly value: number; readonly min?: number; readonly max?: number; readonly label?: string; readonly unit?: string; readonly title?: ReactNode; readonly description?: ReactNode; }
export function Gauge(props: GaugeProps) {
  const size = Math.min(props.config?.height ?? props.height ?? 240, 280);
  const min = props.min ?? 0, max = props.max ?? 100;
  const geometry = gaugeGeometry(props.value, min, max, size);
  const label = props.ariaLabel ?? (typeof props.title === "string" ? props.title : props.label ?? "仪表盘");
  const display = Number.isFinite(props.value) ? (Math.round(props.value * 100) / 100).toString() : "—";
  return <ChartContainer title={props.title} description={props.description} className={["ax-chart--gauge", props.className].filter(Boolean).join(" ")} ariaLabel={label}><Svg width={size} height={size} label={label}><path d={geometry.track} fill="var(--ax-chart-track, var(--ax-surface-muted, #f5f5f7))" /><path d={geometry.path || geometry.track} fill="var(--ax-chart-1, var(--ax-accent-solid, #3e63dd))" opacity={geometry.percent === 0 ? 0 : 1} /><text className="ax-chart__gauge-value" x={geometry.cx} y={geometry.cy + 8} textAnchor="middle">{display + (props.unit ?? "")}</text><text className="ax-chart__gauge-caption" x={geometry.cx} y={geometry.cy + 30} textAnchor="middle">{props.label ?? "当前值"}</text><text className="ax-chart__tick" x={geometry.cx - geometry.radius * 0.72} y={geometry.cy + geometry.radius * 0.3} textAnchor="middle">{compactNumber(min)}</text><text className="ax-chart__tick" x={geometry.cx + geometry.radius * 0.72} y={geometry.cy + geometry.radius * 0.3} textAnchor="middle">{compactNumber(max)}</text></Svg></ChartContainer>;
}

