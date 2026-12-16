/**
 * @file EditorTemplate.tsx
 * @author zhaoxiaowei
 * @date 2026/12/16
 * @responsibility Provide an interactive rich-text editing surface with a controlled plain-text status.
 */
import { useState } from "react";
import { Badge, Button, RichTextEditor } from "@ujnzxw/axiom-react";

/** 编辑器输出经过白名单清理，文档示例只保存在本地状态。 */
export default function EditorTemplate() {
  const [text, setText] = useState("研究计划初稿");
  return (
    <div className="docs-template docs-template--editor">
      <div className="docs-template__toolbar"><div><h2>编辑研究计划</h2><p>支持粗体、斜体、下划线与基础列表。</p></div><Badge tone="success">本地草稿</Badge></div>
      <RichTextEditor label="研究计划正文" defaultValue="<p><strong>研究目标</strong></p><p>整理公开资料，记录可核查的来源与结论。</p>" onChange={(value) => setText(value.text)} minHeight={180} />
      <div className="docs-template__status"><span>当前文本长度：{text.length} 字符</span><div className="docs-actions"><Button size="sm">保存草稿</Button><Button size="sm" variant="primary">提交审阅</Button></div></div>
    </div>
  );
}
