/**
 * @file AdminTemplate.tsx
 * @author zhaoxiaowei
 * @date 2026/12/16
 * @responsibility 提供支持本地搜索的响应式成员管理后台模板。
 */
import { useState } from "react";
import { Badge, Button, DataTable, Icon, Input } from "@ujnzxw/axiom-react";

const members = [
  { name: "林澄", role: "管理员", state: "在线" },
  { name: "周宁", role: "编辑者", state: "离线" },
  { name: "沈言", role: "访客", state: "在线" },
];

/** 搜索只过滤本地示例数据，表格在小屏提供局部滚动。 */
export default function AdminTemplate() {
  const [query, setQuery] = useState("");
  const visible = members.filter((member) => (member.name + " " + member.role).toLowerCase().includes(query.trim().toLowerCase()));
  return (
    <div className="docs-template docs-template--admin">
      <h2>成员管理</h2>
      <div className="docs-filter-row">
        <Input aria-label="搜索成员" placeholder="搜索成员…" prefix={<Icon name="search" size={16} />} value={query} onChange={(event) => setQuery(event.target.value)} />
        <Button size="sm">添加成员</Button>
      </div>
      <DataTable
        caption="成员列表"
        rows={visible}
        rowKey={(row) => row.name}
        empty="没有匹配的成员"
        columns={[
          { key: "name", header: "成员", cell: (row) => row.name },
          { key: "role", header: "角色", cell: (row) => row.role },
          { key: "state", header: "状态", cell: (row) => <Badge tone={row.state === "在线" ? "success" : "neutral"}>{row.state}</Badge> },
        ]}
        compact
      />
    </div>
  );
}
