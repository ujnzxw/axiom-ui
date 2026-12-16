/**
 * @file SettingsTemplate.tsx
 * @author zhaoxiaowei
 * @date 2026/12/16
 * @responsibility 提供分组导航、偏好表单与状态反馈组成的设置中心模板。
 */
import { Alert, Field, Input, Select, Switch } from "@ujnzxw/axiom-react";

/** 导航与表单在窄屏下改为纵向排列，保持字段标签可见。 */
export default function SettingsTemplate() {
  return (
    <div className="docs-template docs-template--settings">
      <h2>设置中心</h2>
      <div className="docs-template__split">
        <nav><span className="is-active">个人偏好</span><span>通知</span><span>成员与权限</span></nav>
        <div>
          <Field label="显示名称"><Input defaultValue="林澄" /></Field>
          <Field label="界面语言"><Select defaultValue="zh"><option value="zh">简体中文</option><option value="en">English</option></Select></Field>
          <Switch label="接收产品更新" defaultChecked />
          <Alert tone="info">示例设置保存在当前页面状态中。</Alert>
        </div>
      </div>
    </div>
  );
}
