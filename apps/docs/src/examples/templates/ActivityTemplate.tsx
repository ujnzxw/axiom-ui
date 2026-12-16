/**
 * @file ActivityTemplate.tsx
 * @author zhaoxiaowei
 * @date 2026/12/16
 * @responsibility Demonstrate a filterable, truthful activity timeline.
 */
import { useState } from "react";
import { Badge, SegmentedControl, Timeline } from "@ujnzxw/axiom-react";

const events = [
  { id: "e1", kind: "tool", title: "读取研究资料", detail: "来源库返回 3 条记录", time: "10:04", tone: "success" as const },
  { id: "e2", kind: "memory", title: "保存阶段性结论", detail: "仅记录已确认的事实", time: "10:05", tone: "active" as const },
  { id: "e3", kind: "approval", title: "等待导出授权", detail: "需要确认输出范围", time: "10:07", tone: "warning" as const },
];

/** 筛选只改变可见事件，不补造任何执行步骤。 */
export default function ActivityTemplate() {
  const [filter, setFilter] = useState<"all" | "tool" | "memory" | "approval">("all");
  const visible = events.filter((event) => filter === "all" || event.kind === filter);
  return (
    <div className="docs-template docs-template--activity">
      <div className="docs-template__toolbar"><div><h2>运行活动</h2><p>仅显示运行时提供的真实事件。</p></div><Badge tone="neutral">{visible.length + " 条事件"}</Badge></div>
      <SegmentedControl label="事件类型" value={filter} onChange={setFilter} options={[{ value: "all", label: "全部" }, { value: "tool", label: "工具" }, { value: "memory", label: "记忆" }, { value: "approval", label: "审批" }]} />
      <Timeline items={visible.map((event) => ({ id: event.id, title: event.title, detail: event.detail, time: event.time, tone: event.tone }))} />
    </div>
  );
}
