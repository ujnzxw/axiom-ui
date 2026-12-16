/**
 * @file ApprovalPattern.tsx
 * @author zhaoxiaowei
 * @date 2026/12/16
 * @responsibility 演示明确授权范围、批准与拒绝后的可恢复反馈。
 */
import { useState } from "react";
import { ApprovalRequest, Button, Result } from "@ujnzxw/axiom-react";

type Decision = "waiting" | "approved" | "rejected";

/** 授权只影响本次展示动作，决策完成后保留可重放入口。 */
export default function ApprovalPattern() {
  const [decision, setDecision] = useState<Decision>("waiting");
  return (
    <div className="docs-pattern__body docs-pattern__narrow">
      {decision === "waiting" ? (
        <ApprovalRequest title="允许归档本月的研究笔记？" onApprove={() => setDecision("approved")} onReject={() => setDecision("rejected")}>
          将归档 <code>notes/2026-12</code> 下的 18 个文件。批准只对本次动作生效。
        </ApprovalRequest>
      ) : (
        <Result
          status={decision === "approved" ? "success" : "info"}
          title={decision === "approved" ? "已记录批准" : "已保留原目录"}
          description="示例只记录本地选择；真实执行由业务服务确认。"
          action={<Button size="sm" onClick={() => setDecision("waiting")}>重新演示</Button>}
        />
      )}
    </div>
  );
}
