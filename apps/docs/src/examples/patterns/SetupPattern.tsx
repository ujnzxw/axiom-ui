/**
 * @file SetupPattern.tsx
 * @author zhaoxiaowei
 * @date 2026/12/16
 * @responsibility 演示可返回、可确认的分步设置流程。
 */
import { useId, useState } from "react";
import { Button, Field, Progress, Radio, Result, Switch } from "@ujnzxw/axiom-react";

/** 步骤只保存在本地状态，返回上一步不会丢失已选通知偏好。 */
export default function SetupPattern() {
  const [step, setStep] = useState(1);
  const [notify, setNotify] = useState(true);
  const radioName = useId();
  return (
    <div className="docs-pattern__body docs-pattern__narrow">
      <Progress value={step * 33} label="设置进度" />
      {step === 1 ? (
        <Field label="工作区类型">
          <Radio name={radioName} defaultChecked /> 个人空间
          <Radio name={radioName} /> 团队空间
        </Field>
      ) : step === 2 ? (
        <Field label="默认通知">
          <Switch label="接收每周摘要" checked={notify} onChange={(event) => setNotify(event.target.checked)} />
        </Field>
      ) : (
        <Result status="success" title="设置已准备就绪" description="核对选项后即可创建，示例不会提交到任何服务器。" />
      )}
      <div className="docs-actions">
        {step > 1 ? <Button onClick={() => setStep(step - 1)}>上一步</Button> : null}
        {step < 3 ? <Button variant="primary" onClick={() => setStep(step + 1)}>下一步</Button> : <Button variant="primary" onClick={() => setStep(1)}>重新开始</Button>}
      </div>
    </div>
  );
}
