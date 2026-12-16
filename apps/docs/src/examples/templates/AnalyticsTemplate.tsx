/**
 * @file AnalyticsTemplate.tsx
 * @author zhaoxiaowei
 * @date 2026/12/16
 * @responsibility Compose statistics and accessible charts into an analytics overview.
 */
import { ChartLegend, LineChart, BarChart } from "@ujnzxw/axiom-charts/react";
import { SegmentedControl, Statistic } from "@ujnzxw/axiom-react";
import { useState } from "react";

const weekly = [
  { label: "周一", value: 18 }, { label: "周二", value: 26 }, { label: "周三", value: 22 },
  { label: "周四", value: 34 }, { label: "周五", value: 30 }, { label: "周六", value: 16 },
];
const sources = [{ label: "搜索", value: 42 }, { label: "收藏", value: 28 }, { label: "分享", value: 18 }];

/** 指标解释总量，图表展示趋势与结构，日期范围只切换真实样本。 */
export default function AnalyticsTemplate() {
  const [range, setRange] = useState<"week" | "month">("week");
  const offset = range === "week" ? 0 : 8;
  return (
    <div className="docs-template docs-template--analytics">
      <div className="docs-template__toolbar"><div><h2>使用分析</h2><p>固定样本 · 最近 7 天</p></div><SegmentedControl label="统计周期" value={range} onChange={setRange} options={[{ value: "week", label: "本周" }, { value: "month", label: "本月" }]} /></div>
      <div className="docs-template__cards docs-template__cards--three"><Statistic label="活跃项目" value="28" delta="+4.6%" trend="up" /><Statistic label="已完成任务" value={range === "week" ? "164" : "612"} delta="+12" trend="up" /><Statistic label="平均处理时间" value="2.4h" delta="−18%" trend="down" /></div>
      <div className="docs-analytics-grid">
        <LineChart title="每日处理量" description="真实的固定示例数据" aria-label="每日处理量折线图" legend={<ChartLegend items={[{ label: "处理量", color: "var(--ax-chart-1)" }]} />} data={weekly.map((item) => ({ ...item, value: item.value + offset }))} smooth={0.28} />
        <BarChart title="来源构成" description="分类颜色仅表达并列关系" aria-label="来源构成柱状图" data={sources} />
      </div>
    </div>
  );
}
