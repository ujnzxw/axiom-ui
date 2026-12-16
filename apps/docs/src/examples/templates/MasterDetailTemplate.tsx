/**
 * @file MasterDetailTemplate.tsx
 * @author zhaoxiaowei
 * @date 2026/12/16
 * @responsibility Demonstrate a keyboard-accessible master list with synchronized detail content.
 */
import { useState } from "react";
import { Badge, DescriptionList } from "@ujnzxw/axiom-react";

const topics = [
  { id: "orientation", title: "研究方向", owner: "林澄", state: "进行中", summary: "围绕知识组织与检索体验建立评估框架。", updated: "10 分钟前" },
  { id: "sources", title: "来源核对", owner: "周宁", state: "已完成", summary: "比对三类公开资料的定义与版本差异。", updated: "1 小时前" },
  { id: "notes", title: "访谈笔记", owner: "沈言", state: "待确认", summary: "整理访谈摘录并保留原始上下文。", updated: "昨天" },
];

/** 左侧集合只选择当前项，右侧面板展示该项的完整信息。 */
export default function MasterDetailTemplate() {
  const [activeId, setActiveId] = useState(topics[0]?.id ?? "");
  const active = topics.find((topic) => topic.id === activeId) ?? topics[0];
  return (
    <div className="docs-template docs-template--master-detail">
      <div className="docs-master-list" role="listbox" aria-label="研究主题">
        {topics.map((topic) => <button key={topic.id} type="button" role="option" aria-selected={topic.id === activeId} className={topic.id === activeId ? "is-active" : ""} onClick={() => setActiveId(topic.id)}><strong>{topic.title}</strong><span>{topic.owner} · {topic.updated}</span></button>)}
      </div>
      <section className="docs-detail-panel" aria-live="polite">
        <div className="docs-template__panel-head"><h2>{active?.title}</h2><Badge tone={active?.state === "已完成" ? "success" : active?.state === "待确认" ? "warning" : "brand"}>{active?.state}</Badge></div>
        <p>{active?.summary}</p>
        <DescriptionList items={[{ label: "负责人", value: active?.owner }, { label: "最近更新", value: active?.updated }, { label: "记录编号", value: <code>{active?.id}</code> }]} />
      </section>
    </div>
  );
}
