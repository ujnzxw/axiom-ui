/**
 * @file LibraryTemplate.tsx
 * @author zhaoxiaowei
 * @date 2026/12/16
 * @responsibility 提供资料上传与可信成果预览组成的文件管理模板。
 */
import { Artifact, Button, FileUpload } from "@ujnzxw/axiom-react";

/** 上传区只表达本地意图，成果卡片仅展示提供的元数据。 */
export default function LibraryTemplate() {
  return (
    <div className="docs-template docs-template--library">
      <h2>文件管理</h2>
      <FileUpload title="上传研究资料" description="拖放文件到此处，或点击选择" />
      <div className="docs-template__cards">
        <Artifact title="年度报告.pdf" meta="PDF · 2.4 MB · 已就绪" actions={<Button size="xs">预览</Button>}>
          <p>成果预览区只展示可信元数据。</p>
        </Artifact>
        <Artifact title="访谈笔记.md" meta="Markdown · 38 KB · 已就绪" actions={<Button size="xs">打开</Button>}>
          <p>支持列表、筛选与版本信息。</p>
        </Artifact>
      </div>
    </div>
  );
}
