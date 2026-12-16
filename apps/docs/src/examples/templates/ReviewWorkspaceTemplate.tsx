/**
 * @file ReviewWorkspaceTemplate.tsx
 * @author zhaoxiaowei
 * @date 2026/12/16
 * @responsibility Demonstrate artifact review, line diff and delivery receipt composition.
 */
import { useState } from "react";
import { Badge } from "@ujnzxw/axiom-react";
import { ArtifactReview, DeliveryReceipt, DiffViewer } from "@ujnzxw/axiom-workbench/react";

const before = "研究目标\n整理三份公开资料\n输出可核查摘要";
const after = "研究目标\n整理三份公开资料并核对来源版本\n输出可核查摘要与差异说明";

/** 业务审批由可信运行时执行，模板只记录本地审阅选择。 */
export default function ReviewWorkspaceTemplate() {
  const [status, setStatus] = useState<"pending" | "approved" | "rejected">("pending");
  return (
    <div className="docs-template docs-template--review">
      <div className="docs-template__toolbar"><div><h2>成果审阅</h2><p>并排查看版本差异，再记录审阅决定。</p></div><Badge tone={status === "approved" ? "success" : status === "rejected" ? "danger" : "warning"}>{status === "approved" ? "已批准" : status === "rejected" ? "已拒绝" : "待审阅"}</Badge></div>
      <ArtifactReview
        artifact={{ id: "report-2", title: "研究摘要.md", kind: "Markdown", version: "v2", status: status === "pending" ? "pending" : status === "approved" ? "approved" : "rejected" }}
        versions={[{ id: "v1", label: "版本 1" }, { id: "v2", label: "版本 2" }]}
        preview={<DiffViewer before={before} after={after} oldLabel="版本 1" newLabel="版本 2" />}
        changes={<p>补充来源版本核对，并增加差异说明。</p>}
        onApprove={() => setStatus("approved")}
        onReject={() => setStatus("rejected")}
      />
      <DeliveryReceipt title="审阅回执" status={status === "pending" ? "等待选择" : "已记录"} items={["记录：research-summary", "版本：v2"]} entries={[{ label: "审阅状态", value: status }, { label: "输出范围", value: "当前工作区" }]} />
    </div>
  );
}
