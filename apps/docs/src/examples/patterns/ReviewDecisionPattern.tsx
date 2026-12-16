/** @file ReviewDecisionPattern.tsx @author zhaoxiaowei @date 2026/12/16 @responsibility Demonstrate an explicit artifact decision with visible diff and receipt. */
import { useState } from "react";
import { ArtifactReview, DeliveryReceipt, DiffViewer } from "@ujnzxw/axiom-workbench/react";

/** 审阅决定只保存在本地，真实批准由可信运行时执行。 */
export default function ReviewDecisionPattern() {
  const [decision, setDecision] = useState<"pending" | "approved" | "rejected">("pending");
  return <div className="docs-pattern__stack"><ArtifactReview artifact={{ id: "summary", title: "研究摘要.md", kind: "Markdown", version: "v2" }} versions={[{ id: "v1", label: "版本 1" }, { id: "v2", label: "版本 2" }]} preview={<DiffViewer before="整理资料\n输出摘要" after="整理资料并核对版本\n输出摘要与差异" mode="split" />} changes={<p>补充来源版本核对。</p>} onApprove={() => setDecision("approved")} onReject={() => setDecision("rejected")} /><DeliveryReceipt title="审阅回执" status={decision} entries={[{ label: "成果", value: "研究摘要.md" }, { label: "版本", value: "v2" }]} /></div>;
}
