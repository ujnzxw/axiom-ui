/**
 * @file MobileTemplate.tsx
 * @author zhaoxiaowei
 * @date 2026/12/16
 * @responsibility 提供窄屏任务列表、可勾选状态与主要操作的移动端模板。
 */
import { useState } from "react";
import { Avatar, Banner, Button, Checkbox, Icon } from "@ujnzxw/axiom-react";

const initialTasks = [
  { title: "整理访谈记录", detail: "今天 · 1 条批注", done: true },
  { title: "核对引用来源", detail: "今天 · 2 条批注", done: false },
  { title: "提交阅读摘要", detail: "今天 · 3 条批注", done: false },
];

/** 勾选状态只保存在本地，剩余数量随任务状态更新。 */
export default function MobileTemplate() {
  const [tasks, setTasks] = useState(initialTasks);
  const remaining = tasks.filter((task) => !task.done).length;
  return (
    <div className="docs-template docs-template--mobile">
      <div className="docs-phone">
        <div className="docs-phone__bar"><Icon name="layers" size={18} label="Northstar" /><strong>今日任务</strong><Avatar fallback="林" size="sm" /></div>
        <Banner tone="brand">{remaining + " 项任务等待处理"}</Banner>
        {tasks.map((task, index) => (
          <div className="docs-phone__item" key={task.title}>
            <Checkbox checked={task.done} onChange={(event) => setTasks((current) => current.map((entry, itemIndex) => itemIndex === index ? { ...entry, done: event.target.checked } : entry))}>{task.title}</Checkbox>
            <span>{task.detail}</span>
          </div>
        ))}
        <Button variant="primary" icon="plus">添加任务</Button>
      </div>
    </div>
  );
}
