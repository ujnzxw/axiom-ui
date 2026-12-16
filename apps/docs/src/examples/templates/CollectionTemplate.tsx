/**
 * @file CollectionTemplate.tsx
 * @author zhaoxiaowei
 * @date 2026/12/16
 * @responsibility Provide a filterable collection page with compact records and status feedback.
 */
import { useState } from "react";
import { Badge, Button, DataTable, Icon, Input } from "@ujnzxw/axiom-react";

const records = [
  { id: "DOC-204", name: "年度研究计划", owner: "林澄", status: "进行中" },
  { id: "DOC-218", name: "访谈资料归档", owner: "周宁", status: "已完成" },
  { id: "DOC-226", name: "术语表整理", owner: "沈言", status: "待确认" },
];

/** 查询在本地示例集合上即时过滤，状态以文字徽标呈现。 */
export default function CollectionTemplate() {
  const [query, setQuery] = useState("");
  const visible = records.filter((record) => (record.id + " " + record.name + " " + record.owner).toLowerCase().includes(query.trim().toLowerCase()));
  return (
    <div className="docs-template docs-template--collection">
      <div className="docs-template__toolbar"><div><h2>研究资料</h2><p>按名称、负责人或编号筛选。</p></div><Button variant="primary" icon="plus">新建资料</Button></div>
      <div className="docs-filter-row"><Input aria-label="查询研究资料" prefix={<Icon name="search" size={16} />} placeholder="搜索资料…" value={query} onChange={(event) => setQuery(event.target.value)} /><Button size="sm" onClick={() => setQuery("")}>清除筛选</Button></div>
      <DataTable
        caption="研究资料集合"
        rows={visible}
        rowKey={(row) => row.id}
        empty="没有匹配的资料"
        compact
        columns={[
          { key: "id", header: "编号", cell: (row) => <code>{row.id}</code> },
          { key: "name", header: "名称", cell: (row) => row.name },
          { key: "owner", header: "负责人", cell: (row) => row.owner },
          { key: "status", header: "状态", cell: (row) => <Badge tone={row.status === "已完成" ? "success" : row.status === "待确认" ? "warning" : "brand"}>{row.status}</Badge> },
        ]}
      />
    </div>
  );
}
