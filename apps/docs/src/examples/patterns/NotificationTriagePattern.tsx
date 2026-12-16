/** @file NotificationTriagePattern.tsx @author zhaoxiaowei @date 2026/12/16 @responsibility Demonstrate persistent notification triage with read and filter state. */
import { useState } from "react";
import { NotificationCenter } from "@ujnzxw/axiom-workbench/react";

const initial = [
  { id: "n1", title: "研究摘要已完成", description: "版本 2 可以进入审阅。", time: "2026-12-16T10:05:00+08:00", category: "task", read: false },
  { id: "n2", title: "等待导出授权", description: "确认目标范围和导出文件。", time: "2026-12-16T09:40:00+08:00", category: "approval", read: false },
];

/** 未读、筛选与批量选择全部由调用方状态控制，组件不连接推送服务。 */
export default function NotificationTriagePattern() {
  const [items, setItems] = useState(initial);
  const [filter, setFilter] = useState("all");
  return <NotificationCenter title="处理通知" items={items} filter={filter} onFilterChange={setFilter} onRead={(id, read) => setItems((current) => current.map((item) => item.id === id ? { ...item, read } : item))} onReadAll={() => setItems((current) => current.map((item) => ({ ...item, read: true })))} />;
}
