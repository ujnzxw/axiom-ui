/**
 * @file WorkspaceTemplate.tsx
 * @author zhaoxiaowei
 * @date 2026/12/16
 * @responsibility 提供导航、任务概览与最近动态组成的通用工作台模板。
 */
import { Button, Icon, Statistic, Timeline } from "@ujnzxw/axiom-react";

/** 左侧导航与右侧工作概览共享同一内容密度与语义 Token。 */
export default function WorkspaceTemplate() {
  return (
    <div className="docs-template docs-template--workspace">
      <aside>
        <Icon name="layers" size={22} label="Northstar" />
        <strong>Northstar</strong>
        <Button size="sm" variant="primary" icon="plus">新建任务</Button>
        {["概览", "研究项目", "阅读清单", "归档"].map((label, index) => <span key={label} className={index === 0 ? "is-active" : ""}>{label}</span>)}
      </aside>
      <main>
        <h2>早上好，林澄</h2>
        <p>你有 3 项待处理任务和 2 条新批注。</p>
        <div className="docs-template__cards">
          <Statistic label="进行中" value="6" delta="+2" />
          <Statistic label="本周完成" value="14" delta="+18%" trend="up" />
        </div>
        <Timeline items={[{ id: "a", title: "整理研究提纲", detail: "周宁 · 10 分钟前", tone: "active" }, { id: "b", title: "核对引用来源", detail: "林澄 · 1 小时前" }]} />
      </main>
    </div>
  );
}
