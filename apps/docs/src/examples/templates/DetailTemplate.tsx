/**
 * @file DetailTemplate.tsx
 * @author zhaoxiaowei
 * @date 2026/12/16
 * @responsibility Present a structured detail page with breadcrumb, actions, facts and activity.
 */
import { Badge, Breadcrumb, Button, Card, CardBody, DescriptionList, Timeline } from "@ujnzxw/axiom-react";

/** 事实、操作和活动历史分层展示，避免把所有信息挤进首屏卡片。 */
export default function DetailTemplate() {
  return (
    <div className="docs-template docs-template--detail">
      <Breadcrumb items={[{ label: "资料库", href: "#" }, { label: "研究资料", href: "#" }, { label: "年度研究计划" }]} />
      <div className="docs-template__toolbar"><div><h2>年度研究计划</h2><p>版本 1.4 · 最近更新于 10 分钟前</p></div><div className="docs-actions"><Badge tone="brand">进行中</Badge><Button size="sm">导出</Button><Button size="sm" variant="primary">编辑计划</Button></div></div>
      <Card><CardBody><DescriptionList items={[{ label: "负责人", value: "林澄" }, { label: "协作成员", value: "周宁、沈言" }, { label: "归档周期", value: "2026 年第四季度" }, { label: "当前版本", value: "1.4" }]} /></CardBody></Card>
      <Card><CardBody><h3>最近活动</h3><Timeline items={[{ id: "created", title: "创建研究提纲", detail: "林澄", time: "09:20", tone: "active" }, { id: "review", title: "完成来源核对", detail: "周宁", time: "10:05" }, { id: "note", title: "补充访谈摘要", detail: "沈言", time: "11:30" }]} /></CardBody></Card>
    </div>
  );
}
