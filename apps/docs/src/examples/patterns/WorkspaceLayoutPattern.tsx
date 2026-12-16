/** @file WorkspaceLayoutPattern.tsx @author zhaoxiaowei @date 2026/12/16 @responsibility Show a resizable workspace with controlled tabs and explicit persistence boundary. */
import { useState } from "react";
import { SplitView, TabGroup } from "@ujnzxw/axiom-workbench/react";

/** 调整结果与标签仅保留在本地，持久化位置由消费者决定。 */
export default function WorkspaceLayoutPattern() {
  const [active, setActive] = useState("outline");
  const tabs = [{ id: "outline", title: "提纲", content: <p>当前研究提纲。</p> }, { id: "sources", title: "来源", content: <p>已选择两份来源。</p> }];
  return <SplitView label="研究布局" firstSize={38}><div className="docs-pattern__pane"><strong>资料目录</strong><span>选择资料后打开预览</span></div><div className="docs-pattern__pane"><TabGroup label="资料视图" tabs={tabs} activeId={active} onSelect={setActive} /></div></SplitView>;
}
