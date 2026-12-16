/**
 * @file DashboardTemplate.tsx
 * @author zhaoxiaowei
 * @date 2026/12/16
 * @responsibility 提供指标摘要与项目状态表组成的通用运营看板模板。
 */
import { Badge, DataTable, Statistic } from "@ujnzxw/axiom-react";

const rows = [
  { name: "北区调研", section: "研究", state: "进行中" },
  { name: "资料归档", section: "运营", state: "已完成" },
  { name: "模板审校", section: "设计", state: "待确认" },
];

/** 指标解释总体趋势，紧凑表格保留逐项状态。 */
export default function DashboardTemplate() {
  return (
    <div className="docs-template docs-template--dashboard">
      <h2>运营概览</h2>
      <div className="docs-template__cards">
        <Statistic label="活跃项目" value="28" delta="+4.6%" trend="up" />
        <Statistic label="已完成" value="164" delta="+12" trend="up" />
        <Statistic label="等待处理" value="7" delta="−2" trend="down" />
      </div>
      <DataTable
        caption="项目状态"
        rows={rows}
        rowKey={(row) => row.name}
        columns={[
          { key: "name", header: "项目", cell: (row) => row.name },
          { key: "section", header: "分组", cell: (row) => row.section },
          { key: "state", header: "状态", cell: (row) => <Badge tone={row.state === "已完成" ? "success" : row.state === "待确认" ? "warning" : "brand"}>{row.state}</Badge> },
        ]}
        compact
      />
    </div>
  );
}
