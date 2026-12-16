/**
 * @file LoginTemplate.tsx
 * @author zhaoxiaowei
 * @date 2026/12/16
 * @responsibility 提供通用登录页布局，示例字段不连接真实认证服务。
 */
import { Badge, Button, Field, Icon, Input } from "@ujnzxw/axiom-react";

/** 品牌区与单一登录任务并列，窄屏自动退让为单列。 */
export default function LoginTemplate() {
  return (
    <div className="docs-template docs-template--login">
      <div className="docs-template__brand">
        <Icon name="layers" size={32} label="Northstar" />
        <h2>Northstar</h2>
        <p>把分散的资料整理成清晰的下一步。</p>
      </div>
      <div className="docs-template__card">
        <Badge tone="brand">欢迎回来</Badge>
        <Field label="工作邮箱"><Input type="email" placeholder="name@example.com" /></Field>
        <Field label="密码" hint="示例模板不会发送真实凭据"><Input type="password" defaultValue="preview-only" /></Field>
        <Button variant="primary">继续工作</Button>
        <span className="ax-text-muted">还没有账号？创建通用示例空间</span>
      </div>
    </div>
  );
}
