/**
 * @file SearchFilterPattern.tsx
 * @author zhaoxiaowei
 * @date 2026/12/16
 * @responsibility 演示查询与状态筛选、空结果恢复和可比较结果表格。
 */
import { useState } from "react";
import { Badge, Button, DataTable, EmptyState, Icon, Input, SegmentedControl } from "@ujnzxw/axiom-react";

type Status = "all" | "active" | "done";
const rows = [
  { id: "PR-104", title: "年度阅读清单", owner: "林澄", status: "active", state: "进行中" },
  { id: "PR-108", title: "研究资料归档", owner: "周宁", status: "done", state: "已完成" },
  { id: "PR-112", title: "季度复盘模板", owner: "沈言", status: "active", state: "进行中" },
];

/** 查询与状态共同过滤同一个集合，空结果保留恢复动作。 */
export default function SearchFilterPattern() {
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<Status>("all");
  const visible = rows.filter((row) => (status === "all" || row.status === status) && (row.id + " " + row.title + " " + row.owner).toLowerCase().includes(query.trim().toLowerCase()));
  return (
    <div className="docs-pattern__body">
      <div className="docs-filter-row">
        <Input aria-label="搜索请求" placeholder="搜索编号、名称或负责人" value={query} onChange={(event) => setQuery(event.target.value)} prefix={<Icon name="search" size={16} />} />
        <SegmentedControl label="请求状态" value={status} onChange={setStatus} options={[{ value: "all", label: "全部" }, { value: "active", label: "进行中" }, { value: "done", label: "已完成" }]} />
      </div>
      {visible.length ? (
        <DataTable
          caption="筛选结果"
          rows={visible}
          rowKey={(row) => row.id}
          columns={[
            { key: "id", header: "编号", cell: (row) => <code>{row.id}</code> },
            { key: "title", header: "名称", cell: (row) => row.title },
            { key: "owner", header: "负责人", cell: (row) => row.owner },
            { key: "state", header: "状态", cell: (row) => <Badge tone={row.status === "done" ? "success" : "brand"}>{row.state}</Badge> },
          ]}
          compact
        />
      ) : (
        <EmptyState title="没有符合条件的请求" description="调整关键词或状态筛选。" action={<Button size="sm" onClick={() => { setQuery(""); setStatus("all"); }}>清除筛选</Button>} />
      )}
    </div>
  );
}
