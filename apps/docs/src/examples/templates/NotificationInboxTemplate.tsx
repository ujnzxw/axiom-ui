/**
 * @file NotificationInboxTemplate.tsx
 * @author zhaoxiaowei
 * @date 2026/12/16
 * @responsibility Compose persistent notifications with filtering, read state and bulk actions.
 */
import { useState } from "react";
import { Badge } from "@ujnzxw/axiom-react";
import { NotificationCenter, type NotificationFilterValue } from "@ujnzxw/axiom-workbench/react";

const initialItems = [
  { id: "n1", title: "研究摘要已完成", description: "版本 2 已通过来源核对，可进入审阅。", time: "2026-12-16T10:05:00+08:00", category: "task", read: false, actions: [{ id: "open", label: "查看成果" }] },
  { id: "n2", title: "等待导出授权", description: "需要确认目标文件夹和导出范围。", time: "2026-12-16T09:40:00+08:00", category: "approval", read: false, actions: [{ id: "review", label: "检查范围" }] },
  { id: "n3", title: "记忆检查已完成", description: "发现两条重复约定，已生成合并建议。", time: "2026-12-15T17:20:00+08:00", category: "memory", read: true },
];

/** 通知记录、分类、已读状态与批量操作均由调用方状态控制。 */
export default function NotificationInboxTemplate() {
  const [items, setItems] = useState(initialItems);
  const [filter, setFilter] = useState<NotificationFilterValue>("all");
  const [selected, setSelected] = useState<string[]>([]);
  const markAll = () => {
    setItems((current) => current.map((item) => ({ ...item, read: true })));
    setSelected([]);
  };
  return (
    <div className="docs-template docs-template--inbox">
      <div className="docs-template__toolbar"><div><h2>通知收件箱</h2><p>按类别与阅读状态处理需要持续关注的事件。</p></div><Badge tone={items.some((item) => !item.read) ? "brand" : "neutral"}>{items.filter((item) => !item.read).length} 条未读</Badge></div>
      <NotificationCenter
        items={items}
        filter={filter}
        onFilterChange={setFilter}
        selectedIds={selected}
        onSelect={(id, checked) => setSelected((current) => checked ? [...new Set([...current, id])] : current.filter((value) => value !== id))}
        onRead={(id, read) => setItems((current) => current.map((item) => item.id === id ? { ...item, read } : item))}
        onReadAll={markAll}
        onRemove={(id) => setItems((current) => current.filter((item) => item.id !== id))}
      />
    </div>
  );
}
