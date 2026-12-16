/**
 * @file AgentTemplate.tsx
 * @author zhaoxiaowei
 * @date 2026/12/16
 * @responsibility 提供由消息、工具事件和真实授权组成的研究助手模板。
 */
import { useState } from "react";
import { Alert, ApprovalRequest, Badge, Message, ToolCall } from "@ujnzxw/axiom-react";

type Decision = "waiting" | "approved" | "rejected";

/** 工具结果与授权状态由运行时提供，模板只呈现当前真实状态。 */
export default function AgentTemplate() {
  const [decision, setDecision] = useState<Decision>("waiting");
  return (
    <div className="docs-template docs-template--agent">
      <h2>研究助手</h2>
      <Message role="user" author="你">请比较三份资料的观点，并给出差异。</Message>
      <Message role="assistant" author="Axiom Assistant" meta={<Badge tone="brand">执行中</Badge>}>
        <p>我会先读取已授权的三份文档。</p>
        <ToolCall name="library.read_document" state="success" summary="读取 3 份资料" />
        {decision === "waiting" ? (
          <ApprovalRequest title="允许生成对比摘要？" onApprove={() => setDecision("approved")} onReject={() => setDecision("rejected")}>
            生成物将保存到当前工作区。
          </ApprovalRequest>
        ) : (
          <Alert tone={decision === "approved" ? "success" : "info"} title={decision === "approved" ? "已允许生成" : "已保留当前工作区"}>
            该示例只更新本地状态，不执行真实保存。
          </Alert>
        )}
      </Message>
    </div>
  );
}
