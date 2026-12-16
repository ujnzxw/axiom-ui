/**
 * @file KnowledgeWorkspaceTemplate.tsx
 * @author zhaoxiaowei
 * @date 2026/12/16
 * @responsibility Compose topic navigation, memory list and inspector into a generic knowledge workspace.
 */
import { useState } from "react";
import { Badge } from "@ujnzxw/axiom-react";
import { KnowledgeBrowser, MemoryInspector, MemoryList } from "@ujnzxw/axiom-workbench/react";

const topics = [
  { id: "research", title: "研究方法", count: 2 },
  { id: "writing", title: "写作约定", count: 1 },
];
const memories = [
  { id: "m1", title: "引用必须先核对来源", summary: "结论需要保留可追溯的资料位置。", content: "引用必须来自已读取的公开资料，并在输出中保留来源标题。", tags: ["研究", "来源"], updatedAt: "今天", scope: "个人空间" },
  { id: "m2", title: "默认使用简洁中文", summary: "避免不必要的术语与宣传式表达。", content: "解释复杂概念时优先使用具体动词和熟悉词汇。", tags: ["写作"], updatedAt: "昨天", scope: "个人空间" },
  { id: "m3", title: "每周复盘一次", summary: "周五整理进展、阻塞和下一步。", tags: ["习惯"], updatedAt: "3 天前", scope: "团队空间" },
];

/** 知识空间只展示受控数据，存储、检索与权限由应用服务负责。 */
export default function KnowledgeWorkspaceTemplate() {
  const [topic, setTopic] = useState("research");
  const [selected, setSelected] = useState("m1");
  const [query, setQuery] = useState("");
  const visible = memories.filter((memory) => !query.trim() || (memory.title + " " + (memory.summary ?? "")).includes(query.trim()));
  const active = memories.find((memory) => memory.id === selected);
  return (
    <div className="docs-template docs-template--knowledge">
      <div className="docs-template__toolbar"><div><h2>知识工作区</h2><p>主题、条目和检查器共享同一受控选择。</p></div><Badge tone="brand">通用记忆模式</Badge></div>
      <KnowledgeBrowser topics={topics} activeId={topic} onSelect={setTopic} query={query} onQueryChange={setQuery}>
        <div className="docs-knowledge-split">
          <MemoryList items={visible} selectedId={selected} onSelect={setSelected} />
          <MemoryInspector memory={active ?? memories[0]!} />
        </div>
      </KnowledgeBrowser>
    </div>
  );
}
