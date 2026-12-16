/** @file charts.test.mjs @author zhaoxiaowei @date 2026/12/16 */
import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { createSSRApp, h } from "vue";
import { renderToString } from "vue/server-renderer";
import * as reactCharts from "../dist/react.js";
import * as vueCharts from "../dist/vue.js";
import { arcPath, cartesianModel, gaugeGeometry, linePath, niceScale, pieSegments, radarPolygon, resolveChartConfig } from "../dist/core.js";

const data = [{ label: "一月", value: 12 }, { label: "二月", value: 28 }, { label: "三月", value: 19 }];
const scatter = [{ label: "A", x: 2, y: 5 }, { label: "B", x: 7, y: 9 }];
const radar = { axes: ["速度", "质量", "成本", "覆盖"], series: [{ name: "当前", values: [80, 65, 72, 90] }] };
const heatmap = { rows: ["甲", "乙"], columns: ["早", "晚"], cells: [{ row: 0, column: 0, value: 3 }, { row: 1, column: 1, value: 8 }] };
const reactProps = {
  LineChart: { data }, AreaChart: { data, series: [{ name: "A", data }, { name: "B", data: data.map((entry) => ({ ...entry, value: entry.value + 4 })) }] }, BarChart: { data }, HorizontalBarChart: { data },
  Sparkline: { values: [2, 5, 3, 8, 6] }, MiniTrend: { values: [2, 5, 3, 8, 6], delta: "+8%" }, PieChart: { data }, DonutChart: { data, centerLabel: "59" }, ScatterChart: { data: scatter }, RadarChart: radar, Heatmap: { data: heatmap }, Gauge: { value: 72, label: "完成率" },
};
const vueProps = {
  LineChart: { data }, AreaChart: { data }, BarChart: { data }, HorizontalBarChart: { data }, Sparkline: { values: [2, 5, 3, 8, 6] }, MiniTrend: { values: [2, 5, 3, 8, 6], delta: "+8%" }, PieChart: { data }, DonutChart: { data, centerLabel: "59" }, ScatterChart: { data: scatter }, RadarChart: radar, Heatmap: { data: heatmap }, Gauge: { value: 72, label: "完成率" },
};

test("chart geometry is deterministic and bounded", () => {
  const scale = niceScale([3, 97], 5, true);
  assert.equal(scale.min, 0);
  assert.ok(scale.max >= 100 && scale.ticks.length >= 5);
  assert.match(linePath([{ x: 0, y: 10 }, { x: 10, y: 0 }], 0), /^M0 10 L10 0$/);
  assert.match(linePath([{ x: 0, y: 10 }, { x: 10, y: 0 }, { x: 20, y: 4 }], 0.2), / C/);
  const config = resolveChartConfig({ height: 320, padding: { left: 50 } });
  assert.equal(config.height, 320);
  assert.equal(config.padding.left, 50);
  assert.equal(config.padding.bottom, 38);
  const segments = pieSegments(data, { size: 200, innerRadius: 30 });
  assert.equal(segments.length, 3);
  assert.ok(Math.abs(segments.reduce((sum, item) => sum + item.percent, 0) - 1) < 1e-9);
  assert.match(segments[0].path, /^M.* A/);
  assert.match(arcPath(100, 100, 80, -Math.PI / 2, Math.PI * 1.5), / A.* A/);
  assert.equal(radarPolygon([80, 65, 72, 90], 4, 100, 100, 60).points.length, 4);
  const gauge = gaugeGeometry(150, 0, 100, 200);
  assert.equal(gauge.percent, 1);
  assert.ok(gauge.path.length > 10);
  assert.equal(cartesianModel([{ name: "A", data }]).series[0].points.length, 3);
});

test("React charts render real SVG primitives for every chart family", () => {
  for (const [name, props] of Object.entries(reactProps)) {
    const html = renderToStaticMarkup(React.createElement(reactCharts[name], { ...props, ariaLabel: name }));
    assert.match(html, /<svg/, name + " should render an SVG");
    assert.match(html, new RegExp(name), name + " should expose accessible label");
    assert.match(html, /<(path|rect|circle|line)/, name + " should render geometry");
    assert.doesNotMatch(html, /NaN|undefined/, name + " should not emit invalid geometry");
  }
  assert.match(renderToStaticMarkup(React.createElement(reactCharts.ChartLegend, { items: [{ label: "甲" }, { label: "乙" }] })), /ax-chart__legend-item/);
  assert.match(renderToStaticMarkup(React.createElement(reactCharts.ChartContainer, { title: "空态", empty: true }, "x")), /暂无图表数据/);
  const tooltip = renderToStaticMarkup(React.createElement(reactCharts.ChartTooltip, { visible: true, label: "三月", value: "19" }, React.createElement("button", null, "查看")));
  assert.match(tooltip, /role="tooltip"/);
  const tooltipId = tooltip.match(/id="([^"]+)" role="tooltip"/)?.[1];
  assert.ok(tooltipId);
  assert.match(tooltip, new RegExp(`aria-describedby="${tooltipId}"`));
});

test("Vue charts render matching SVG families and escape labels", async () => {
  for (const [name, props] of Object.entries(vueProps)) {
    const app = createSSRApp({ render: () => h(vueCharts[name], { ...props, ariaLabel: name }) });
    const html = await renderToString(app);
    assert.match(html, /<svg/, name + " should render an SVG");
    assert.match(html, new RegExp(name), name + " should expose accessible label");
    assert.match(html, /<(path|rect|circle|line)/, name + " should render geometry");
    assert.doesNotMatch(html, /NaN|undefined/, name + " should not emit invalid geometry");
  }
  const escaped = await renderToString(createSSRApp({ render: () => h(vueCharts.BarChart, { data: [{ label: "<script>alert(1)</script>", value: 3 }] }) }));
  assert.doesNotMatch(escaped, /<script>alert/);
  assert.match(escaped, /&lt;script&gt;alert/);
  assert.match(await renderToString(createSSRApp({ render: () => h(vueCharts.ChartLegend, { items: [{ label: "甲" }] }) })), /ax-chart__legend-item/);
  const tooltip = await renderToString(createSSRApp({ render: () => h(vueCharts.ChartTooltip, { visible: true, label: "三月", value: "19" }, { default: () => h("button", null, "查看") }) }));
  assert.match(tooltip, /aria-describedby="([^"]+)"[^>]*>查看/);
  assert.match(tooltip, /role="tooltip"/);
});

test("optional styles are distributed and respect reduced motion", () => {
  const css = readFileSync(new URL("../dist/styles.css", import.meta.url), "utf8");
  assert.match(css, /prefers-reduced-motion:\s*reduce/);
  assert.match(css, /var\(--ax-chart-line-width/);
});

