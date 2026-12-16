/**
 * @file core.ts
 * @author zhaoxiaowei
 * @date 2026/12/16
 * @responsibility Define optional chart contracts, token references, scales and deterministic SVG geometry shared by React and Vue.
 */

export interface ChartDatum { readonly label: string; readonly value: number; readonly color?: string; }
export interface ChartSeries { readonly name: string; readonly color?: string; readonly data: readonly ChartDatum[]; }
export interface ScatterDatum { readonly label?: string; readonly x: number; readonly y: number; readonly color?: string; }
export interface RadarSeries { readonly name: string; readonly color?: string; readonly values: readonly number[]; }
export interface HeatmapCell { readonly row: number; readonly column: number; readonly value: number; }
export interface HeatmapData { readonly rows: readonly string[]; readonly columns: readonly string[]; readonly cells: readonly HeatmapCell[]; }
export interface ChartPoint { readonly x: number; readonly y: number; readonly value: number; readonly label: string; readonly index: number; }
export interface ChartTick { readonly value: number; readonly position: number; readonly label: string; }
export interface PlotBounds { readonly left: number; readonly top: number; readonly right: number; readonly bottom: number; readonly width: number; readonly height: number; }
export interface ChartConfig {
  readonly width: number; readonly height: number;
  readonly padding: { readonly top: number; readonly right: number; readonly bottom: number; readonly left: number };
  readonly lineWidth: number; readonly smooth: number; readonly barWidth: number; readonly pointRadius: number; readonly tickCount: number; readonly animationDuration: number;
}
export interface ChartOptions { readonly className?: string | undefined; readonly height?: number | undefined; readonly ariaLabel?: string | undefined; readonly colors?: readonly string[] | undefined; readonly config?: Partial<ChartConfig> | undefined; readonly animate?: boolean | undefined; }
export interface CartesianProps extends ChartOptions {
  readonly data?: readonly ChartDatum[] | undefined; readonly series?: readonly ChartSeries[] | undefined; readonly smooth?: number | undefined; readonly showGrid?: boolean | undefined; readonly showPoints?: boolean | undefined;
  readonly valueFormatter?: ((value: number) => string) | undefined;
}

/** Design tokens are CSS references with neutral fallbacks; they are not duplicated as business data. */
export const CHART_DESIGN_TOKENS = Object.freeze({
  palette: [
    "var(--ax-chart-1, var(--ax-accent-solid, #3e63dd))",
    "var(--ax-chart-2, var(--ax-info-solid, #0891b2))",
    "var(--ax-chart-3, var(--ax-accent-solid, #7c3aed))",
    "var(--ax-chart-4, var(--ax-success-solid, #16a34a))",
    "var(--ax-chart-5, var(--ax-warning-solid, #d97706))",
    "var(--ax-chart-6, #db2777)",
  ],
  contrast: "var(--ax-chart-contrast, #71e2d1)",
  axis: "var(--ax-chart-axis, var(--ax-text-muted, #6e6e73))",
  grid: "var(--ax-chart-grid, var(--ax-border-subtle, #e2e8f0))",
  label: "var(--ax-chart-label, var(--ax-text-secondary, #3e3e3e))",
  surface: "var(--ax-chart-tooltip-bg, var(--ax-surface-raised, #ffffff))",
  border: "var(--ax-border, #d2d2d7)",
  track: "var(--ax-chart-track, var(--ax-surface-muted, #f5f5f7))",
  font: "var(--ax-font-sans, system-ui, sans-serif)",
});

/** Default chart geometry and presentation only; data, scales and labels are supplied by consumers or computed from data. */
export const DEFAULT_CHART_CONFIG: ChartConfig = Object.freeze({
  width: 640, height: 280, padding: { top: 20, right: 20, bottom: 38, left: 46 },
  lineWidth: 2, smooth: 0.28, barWidth: 34, pointRadius: 3.5, tickCount: 5, animationDuration: 240,
});

/** Merge a consumer chart configuration over defaults without mutating inputs. */
export function resolveChartConfig(config: Partial<ChartConfig> = {}): ChartConfig {
  return { ...DEFAULT_CHART_CONFIG, ...config, padding: { ...DEFAULT_CHART_CONFIG.padding, ...(config.padding ?? {}) } };
}

/** Resolve a series color from business overrides, Axiom chart tokens, or the chart palette. */
export function chartColor(index: number, color?: string, colors?: readonly string[]): string {
  if (color) return color;
  const palette = colors && colors.length ? colors : CHART_DESIGN_TOKENS.palette;
  return palette[index % palette.length] ?? palette[0]!;
}

/** Plot rectangle inside a responsive SVG viewBox. */
export function plotBounds(config: ChartConfig): PlotBounds {
  const width = Math.max(1, config.width - config.padding.left - config.padding.right);
  const height = Math.max(1, config.height - config.padding.top - config.padding.bottom);
  return { left: config.padding.left, top: config.padding.top, right: config.padding.left + width, bottom: config.padding.top + height, width, height };
}

/** Produce clean numeric ticks containing the input extent. */
export function niceScale(values: readonly number[], count = 5, includeZero = false): { min: number; max: number; ticks: number[] } {
  const finite = values.filter(Number.isFinite);
  let low = finite.length ? Math.min(...finite) : 0;
  let high = finite.length ? Math.max(...finite) : 1;
  if (includeZero) { low = Math.min(0, low); high = Math.max(0, high); }
  if (low === high) high = low === 0 ? 1 : low + Math.abs(low) * 0.2;
  const raw = Math.max(Number.EPSILON, (high - low) / Math.max(1, count));
  const magnitude = 10 ** Math.floor(Math.log10(raw));
  const residual = raw / magnitude;
  const step = (residual <= 1 ? 1 : residual <= 2 ? 2 : residual <= 2.5 ? 2.5 : residual <= 5 ? 5 : 10) * magnitude;
  const min = Math.floor(low / step) * step;
  const max = Math.ceil(high / step) * step;
  const ticks: number[] = [];
  for (let value = min; value <= max + step / 2; value += step) ticks.push(Number(value.toPrecision(12)));
  return { min, max, ticks };
}

export function linearScale(value: number, sourceMin: number, sourceMax: number, targetMin: number, targetMax: number): number {
  if (sourceMax === sourceMin) return (targetMin + targetMax) / 2;
  return targetMin + ((value - sourceMin) / (sourceMax - sourceMin)) * (targetMax - targetMin);
}

export function compactNumber(value: number): string {
  if (!Number.isFinite(value)) return "—";
  return new Intl.NumberFormat("zh-CN", { notation: Math.abs(value) >= 10000 ? "compact" : "standard", maximumFractionDigits: Math.abs(value) < 10 && value % 1 !== 0 ? 2 : 1 }).format(value);
}

export function normalizeSeries(data?: readonly ChartDatum[], series?: readonly ChartSeries[]): ChartSeries[] {
  if (series && series.length) return series.map((entry) => ({ ...entry, data: entry.data.filter((datum) => Number.isFinite(datum.value)) }));
  return [{ name: "series", data: (data ?? []).filter((datum) => Number.isFinite(datum.value)) }];
}

export function cartesianModel(seriesInput: readonly ChartSeries[], options: { config?: Partial<ChartConfig> | undefined; smooth?: number | undefined; colors?: readonly string[] | undefined; includeZero?: boolean | undefined; extraValues?: readonly number[] | undefined } = {}): {
  config: ChartConfig; bounds: PlotBounds; min: number; max: number; ticks: ChartTick[]; xLabels: ChartTick[];
  series: Array<{ name: string; color: string; points: ChartPoint[]; line: string; area: string }>;
} {
  const config = resolveChartConfig(options.config);
  const bounds = plotBounds(config);
  const all = seriesInput.flatMap((entry) => entry.data.map((datum) => datum.value));
  const scale = niceScale([...all, ...(options.extraValues ?? [])], config.tickCount, options.includeZero ?? true);
  const labels = seriesInput[0]?.data ?? [];
  const count = labels.length;
  const xAt = (index: number) => count <= 1 ? bounds.left + bounds.width / 2 : bounds.left + (index / (count - 1)) * bounds.width;
  const yAt = (value: number) => linearScale(value, scale.min, scale.max, bounds.bottom, bounds.top);
  const ticks = scale.ticks.map((value) => ({ value, position: yAt(value), label: compactNumber(value) }));
  const xLabels = labels.map((datum, index) => ({ value: index, position: xAt(index), label: datum.label }));
  const series = seriesInput.map((entry, seriesIndex) => {
    const color = chartColor(seriesIndex, entry.color, options.colors);
    const points = entry.data.map((datum, index) => ({ x: xAt(index), y: yAt(datum.value), value: datum.value, label: datum.label, index }));
    const line = linePath(points, options.smooth ?? config.smooth);
    const area = points.length ? line + " L" + points.at(-1)!.x + " " + bounds.bottom + " L" + points[0]!.x + " " + bounds.bottom + " Z" : "";
    return { name: entry.name, color, points, line, area };
  });
  return { config, bounds, min: scale.min, max: scale.max, ticks, xLabels, series };
}

/** Build a line path with optional bounded smoothing; monotonic ordering is preserved within the data extent. */
export function linePath(points: readonly Pick<ChartPoint, "x" | "y">[], smooth = 0): string {
  if (!points.length) return "";
  if (points.length === 1) return "M" + points[0]!.x + " " + points[0]!.y;
  const tension = Math.max(0, Math.min(0.5, smooth / 2));
  let path = "M" + points[0]!.x + " " + points[0]!.y;
  for (let index = 0; index < points.length - 1; index += 1) {
    const previous = points[Math.max(0, index - 1)]!;
    const current = points[index]!;
    const next = points[index + 1]!;
    const following = points[Math.min(points.length - 1, index + 2)]!;
    if (tension === 0) { path += " L" + next.x + " " + next.y; continue; }
    const c1x = current.x + (next.x - previous.x) * tension;
    const c1y = current.y + (next.y - previous.y) * tension;
    const c2x = next.x - (following.x - current.x) * tension;
    const c2y = next.y - (following.y - current.y) * tension;
    path += " C" + c1x + " " + c1y + " " + c2x + " " + c2y + " " + next.x + " " + next.y;
  }
  return path;
}

export function polarPoint(cx: number, cy: number, radius: number, angle: number): { x: number; y: number } {
  return { x: cx + Math.cos(angle) * radius, y: cy + Math.sin(angle) * radius };
}

/** SVG arc path from start to end angle; full circles are split into two arcs. */
export function arcPath(cx: number, cy: number, outerRadius: number, startAngle: number, endAngle: number, innerRadius = 0): string {
  const sweep = endAngle - startAngle;
  if (!Number.isFinite(sweep) || outerRadius <= 0 || sweep <= 0) return "";
  if (sweep >= Math.PI * 2 - 1e-6) {
    const mid = startAngle + Math.PI;
    return arcPath(cx, cy, outerRadius, startAngle, mid, innerRadius) + " " + arcPath(cx, cy, outerRadius, mid, endAngle - 1e-5, innerRadius);
  }
  const outerStart = polarPoint(cx, cy, outerRadius, startAngle);
  const outerEnd = polarPoint(cx, cy, outerRadius, endAngle);
  const large = sweep > Math.PI ? 1 : 0;
  if (innerRadius <= 0) return "M" + cx + " " + cy + " L" + outerStart.x + " " + outerStart.y + " A" + outerRadius + " " + outerRadius + " 0 " + large + " 1 " + outerEnd.x + " " + outerEnd.y + " Z";
  const innerEnd = polarPoint(cx, cy, innerRadius, endAngle);
  const innerStart = polarPoint(cx, cy, innerRadius, startAngle);
  return "M" + outerStart.x + " " + outerStart.y + " A" + outerRadius + " " + outerRadius + " 0 " + large + " 1 " + outerEnd.x + " " + outerEnd.y + " L" + innerEnd.x + " " + innerEnd.y + " A" + innerRadius + " " + innerRadius + " 0 " + large + " 0 " + innerStart.x + " " + innerStart.y + " Z";
}

export interface PieSegment { label: string; value: number; percent: number; color: string; path: string; startAngle: number; endAngle: number; }

export function pieSegments(data: readonly ChartDatum[], options: { size?: number; innerRadius?: number; colors?: readonly string[]; startAngle?: number } = {}): PieSegment[] {
  const safe = data.filter((datum) => Number.isFinite(datum.value) && datum.value > 0);
  const total = safe.reduce((sum, datum) => sum + datum.value, 0);
  if (total <= 0) return [];
  const size = options.size ?? 280;
  const innerRadius = options.innerRadius ?? 0;
  const outerRadius = size / 2 - 8;
  let angle = options.startAngle ?? -Math.PI / 2;
  return safe.map((datum, index) => {
    const startAngle = angle;
    const endAngle = angle + (datum.value / total) * Math.PI * 2;
    angle = endAngle;
    return { label: datum.label, value: datum.value, percent: datum.value / total, color: chartColor(index, datum.color, options.colors), path: arcPath(size / 2, size / 2, outerRadius, startAngle, endAngle, innerRadius), startAngle, endAngle };
  });
}

export function radarPolygon(values: readonly number[], axes: number, cx: number, cy: number, radius: number, min = 0, max?: number): { points: Array<{ x: number; y: number }>; path: string } {
  const high = max ?? Math.max(1, ...values.filter(Number.isFinite));
  const low = Math.min(min, high);
  const points = Array.from({ length: axes }, (_, index) => polarPoint(cx, cy, linearScale(Math.max(low, Math.min(high, values[index] ?? low)), low, high, 0, radius), -Math.PI / 2 + (index * Math.PI * 2) / Math.max(1, axes)));
  return { points, path: points.length ? "M" + points.map((point) => point.x + " " + point.y).join(" L") + " Z" : "" };
}

export function gaugeGeometry(value: number, min = 0, max = 100, size = 220): { path: string; track: string; percent: number; cx: number; cy: number; radius: number; startAngle: number; endAngle: number; currentAngle: number } {
  const safeMax = max === min ? min + 1 : max;
  const percent = Math.max(0, Math.min(1, (value - min) / (safeMax - min)));
  const cx = size / 2;
  const cy = size / 2 + size * 0.08;
  const radius = size * 0.38;
  const startAngle = Math.PI * 0.75;
  const endAngle = Math.PI * 2.25;
  return { path: arcPath(cx, cy, radius, startAngle, startAngle + (endAngle - startAngle) * Math.max(0.0001, percent), radius * 0.72), track: arcPath(cx, cy, radius, startAngle, endAngle, radius * 0.72), percent, cx, cy, radius, startAngle, endAngle, currentAngle: startAngle + (endAngle - startAngle) * percent };
}

export function heatmapColor(value: number, min: number, max: number, lowOpacity = 0.16, highOpacity = 0.94): number {
  if (max === min) return max === 0 ? lowOpacity : highOpacity;
  return lowOpacity + ((value - min) / (max - min)) * (highOpacity - lowOpacity);
}

