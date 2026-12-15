/**
 * @file App.tsx
 * @author zhaoxiaowei
 * @date 2026/12/15
 * @responsibility Present the interactive Axiom UI documentation consumer built with Axiom React.
 */
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import {
  Accordion,
  ActionCard,
  Alert,
  ApprovalRequest,
  Artifact,
  Badge,
  Banner,
  Breadcrumb,
  Button,
  Citation,
  CodeBlock,
  Composer,
  ContextUsage,
  DataTable,
  DescriptionList,
  Dialog,
  EmptyState,
  ExecutionTimeline,
  Field,
  Icon,
  IconButton,
  Input,
  Kbd,
  Link,
  Message,
  Progress,
  RuntimeStatus,
  SegmentedControl,
  Select,
  Skeleton,
  SourceList,
  Statistic,
  StatusIndicator,
  StreamingText,
  Switch,
  Tabs,
  TaskPlan,
  TaskProgress,
  Textarea,
  ThinkingIndicator,
  Timeline,
  ToastRegion,
  ToolCall,
  Typography,
  type RuntimeState,
} from "@ujnzxw/axiom-react";
import { ActionRegistry, PROTOCOL_VERSION, type UiDocument } from "@ujnzxw/axiom-json-render";
import { AxiomDocumentView } from "@ujnzxw/axiom-json-render/react";
import { componentCatalog, getComponent, searchComponents, type ComponentCategory, type ComponentManifest } from "@ujnzxw/axiom-registry";
import {
  auditRules,
  componentExamples,
  navItems,
  radiusRows,
  runtimeStates,
  semanticGroups,
  spacingRows,
  typographyRows,
} from "./content.js";

type ThemeName = "default" | "deepwork" | "netfree";
type Scheme = "light" | "dark";
type Density = "comfortable" | "compact";

const themeMeta: Array<{ id: ThemeName; label: string; statement: string }> = [
  { id: "default", label: "Axiom Default", statement: "青蓝信号色，冷静的通用秩序。" },
  { id: "deepwork", label: "DeepWork", statement: "黑白灰中性色，克制、精确并适合长时间专注。" },
  { id: "netfree", label: "Netfree", statement: "以生产基线为准，完整保留苹果灰、Indigo 与 AI Violet。" },
];

const categoryLabels: Record<ComponentCategory, string> = {
  foundation: "基础",
  input: "输入",
  navigation: "导航",
  layout: "布局",
  feedback: "反馈",
  data: "数据",
  ai: "AI Native",
};

function readHash(): string {
  const raw = window.location.hash.replace(/^#\/?/, "");
  return raw || "overview";
}

function isMac(): boolean {
  return /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent);
}

function AxisMark({ size = 30 }: { size?: number }) {
  return (
    <svg className="axiom-mark" width={size} height={size} viewBox="0 0 32 32" aria-hidden="true">
      <rect x="2.5" y="2.5" width="27" height="27" rx="7" fill="none" stroke="currentColor" strokeWidth="1.5" />
      <path d="M16 6v20M6 16h20" stroke="currentColor" strokeWidth="1.5" />
      <circle cx="16" cy="16" r="3.2" fill="currentColor" />
      <circle cx="23.5" cy="8.5" r="1.4" fill="currentColor" />
    </svg>
  );
}

function PageHeading({ eyebrow, title, lead, children }: { eyebrow: string; title: string; lead: string; children?: ReactNode }) {
  return (
    <header className="docs-page-heading">
      <div>
        <span className="docs-eyebrow">{eyebrow}</span>
        <h1>{title}</h1>
        <p>{lead}</p>
      </div>
      {children ? <div className="docs-page-heading__aside">{children}</div> : null}
    </header>
  );
}

function CodeSample({ react, vue }: { react: string; vue: string }) {
  const [framework, setFramework] = useState<"react" | "vue">("react");
  return (
    <div className="docs-code-sample">
      <SegmentedControl
        label="示例框架"
        value={framework}
        onChange={setFramework}
        options={[{ value: "react", label: "React" }, { value: "vue", label: "Vue" }]}
      />
      <CodeBlock language="tsx">{framework === "react" ? react : vue}</CodeBlock>
    </div>
  );
}

function OverviewPage({ navigate }: { navigate: (route: string) => void }) {
  return (
    <div className="docs-page docs-overview">
      <section className="docs-hero" aria-labelledby="axiom-hero-title">
        <div className="docs-hero__copy">
          <Badge tone="brand">Axiom UI · v0.1.0</Badge>
          <h1 id="axiom-hero-title">
            Design from
            <br />
            first principles.
          </h1>
          <p className="docs-hero__lead">从第一性原理出发，构建设计秩序。一个同时服务人、React、Vue 与 Coding Agent 的设计系统。</p>
          <div className="docs-actions">
            <Button variant="primary" icon="arrow-right" onClick={() => navigate("foundations/colors")}>探索基础</Button>
            <Button variant="secondary" icon="component" onClick={() => navigate("components")}>组件目录</Button>
          </div>
        </div>
        <div className="axiom-field" aria-label="Axiom UI 秩序示意：共享 Token 轴连接 React、Vue、Core 与 Agent">
          <div className="axiom-field__axis axiom-field__axis--x" />
          <div className="axiom-field__axis axiom-field__axis--y" />
          <span className="axiom-field__origin"><AxisMark size={32} /></span>
          <span className="axiom-field__label axiom-field__label--top">semantic order</span>
          <span className="axiom-field__label axiom-field__label--side">first principles</span>
          {["React", "Vue", "Core", "Agent"].map((label, index) => (
            <span key={label} className={`axiom-field__node axiom-field__node--${index + 1}`}>{label}</span>
          ))}
          <div className="axiom-field__bars" aria-hidden="true"><i /><i /><i /><i /></div>
        </div>
      </section>

      <section className="docs-principles" aria-label="设计原则">
        {[
          ["01", "结构先于装饰", "用间距、对齐和语义层级建立秩序。阴影和玻璃只表达真实的层叠关系。"],
          ["02", "一个事实源", "OKLCH Token 同时编译为 CSS、DTCG、React、Vue、机器目录与审计规则。"],
          ["03", "状态来自运行时", "AI 过程只投影真实事件。组件不补造步骤、不猜测进度、不展示隐藏推理。"],
          ["04", "Agent 是一等用户", "渐进加载、版本校验和可解释的审计，让代码智能体稳定地读、选、用和检查。"],
        ].map(([number, title, body]) => (
          <article key={number} className="docs-principle">
            <span>{number}</span><h2>{title}</h2><p>{body}</p>
          </article>
        ))}
      </section>

      <section className="docs-quickstart">
        <div>
          <span className="docs-eyebrow">Quick start</span>
          <h2>从一个 Token 入口开始。</h2>
          <p>文档站、React 与 Vue 共享同一份 CSS 契约。产品主题只替换语义映射，不复制组件。</p>
          <div className="docs-inline-links">
            <Link href="#/themes" onClick={(event) => { event.preventDefault(); navigate("themes"); }}>切换产品主题</Link>
            <Link href="#/agents" onClick={(event) => { event.preventDefault(); navigate("agents"); }}>查看 Agent 工作流</Link>
          </div>
        </div>
        <CodeBlock language="bash">{`pnpm add ./releases/ujnzxw-axiom-tokens-0.1.0.tgz \\\n  ./releases/ujnzxw-axiom-css-0.1.0.tgz \\\n  ./releases/ujnzxw-axiom-react-0.1.0.tgz`}</CodeBlock>
      </section>
    </div>
  );
}

function ColorsPage({ copy }: { copy: (text: string, label: string) => void }) {
  const [query, setQuery] = useState("");
  const normalized = query.trim().toLowerCase();
  const groups = semanticGroups.map((group) => ({
    ...group,
    entries: group.entries.filter((entry) => !normalized || `${entry.name} ${entry.label} ${entry.description}`.toLowerCase().includes(normalized)),
  })).filter((group) => group.entries.length > 0);
  return (
    <div className="docs-page">
      <PageHeading eyebrow="Foundations / Color" title="Color is relationship." lead="颜色先表达层级、状态与关系，再表达品牌。所有语义色来自同一组 OKLCH 阶，主题切换只改变映射。">
        <Input aria-label="查询语义色" placeholder="查询 canvas、danger、focus…" prefix={<Icon name="search" size={16} />} value={query} onChange={(event) => setQuery(event.target.value)} />
      </PageHeading>
      <div className="docs-callout-row">
        <span><i className="docs-dot" style={{ background: "var(--ax-brand-solid)" }} />90% 中性结构</span>
        <span><i className="docs-dot" style={{ background: "var(--ax-text-secondary)" }} />9% 文本与边界</span>
        <span><i className="docs-dot" style={{ background: "var(--ax-accent-solid)" }} />1% 关键强调</span>
      </div>
      <div className="docs-token-groups">
        {groups.map((group) => (
          <section key={group.title} className="docs-token-group" aria-labelledby={`token-${group.title}`}>
            <div className="docs-section-label"><h2 id={`token-${group.title}`}>{group.title}</h2><span>{group.entries.length} roles</span></div>
            <div className="docs-token-grid">
              {group.entries.map((entry) => (
                <button key={entry.name} type="button" className="docs-token" onClick={() => copy(`var(--ax-${entry.name})`, entry.name)}>
                  <span className="docs-token__swatch" style={{ background: `var(--ax-${entry.name})` }} />
                  <span className="docs-token__copy"><strong>{entry.label}</strong><code>--ax-{entry.name}</code><small>{entry.description}</small></span>
                  <Icon name="copy" size={14} />
                </button>
              ))}
            </div>
          </section>
        ))}
      </div>
      <section className="docs-ramp-section">
        <div className="docs-section-label"><h2>OKLCH primitives</h2><span>色阶只作为语义映射的原料</span></div>
        {["neutral", "brand-axiom", "brand-cobalt", "brand-qut", "status-green", "status-red"].map((family) => (
          <div key={family} className="docs-ramp">
            <span>{family}</span>
            <div>{Array.from({ length: 12 }, (_, index) => <i key={index} title={`${family} ${index + 1}`} style={{ background: `var(--ax-color-${family}-${index + 1})` }} />)}</div>
          </div>
        ))}
      </section>
    </div>
  );
}

function TypographyPage() {
  return (
    <div className="docs-page">
      <PageHeading eyebrow="Foundations / Typography" title="Type carries the hierarchy." lead="本地系统字体优先，不发起在线字体请求。正文保持舒适行长，中文、英文与数字在各自节奏中对齐。" />
      <div className="docs-type-specimens">
        {typographyRows.map((row) => (
          <article key={row.variant} className="docs-type-row">
            <div className="docs-type-row__meta"><code>{row.variant}</code><span>{row.size}</span></div>
            <Typography variant={row.variant}>{row.variant === "display" ? "秩序生于留白" : row.variant === "metadata" ? "Axiom / 2026.12 / 09:41" : "清晰，是对复杂工作最基本的尊重。"}</Typography>
            <p>{row.usage}</p>
          </article>
        ))}
      </div>
      <section className="docs-reading-sample">
        <span className="docs-eyebrow">Reading sample</span>
        <h2>把重要信息放在读者自然的视线路径上。</h2>
        <p>一个界面不应通过加粗、边框和鲜艳颜色争夺注意力。标题说明对象，正文解释关系，标签标出动作，元信息安静地标注时间与来源。Axiom UI 使用 400 与 500 字重完成绝大多数层级，让长会话和密集表格在连续使用中保持稳定。</p>
        <p>数字使用等宽数字特性。在中英文混排时保留中文标点节奏，在代码、路径和模型名中切换到等宽字体，并允许长 token 自然换行。</p>
        <div className="docs-inline-code-row"><code>--ax-font-sans</code><code>--ax-font-mono</code><code>font-variant-numeric: tabular-nums</code></div>
      </section>
    </div>
  );
}

function GeometryPage() {
  return (
    <div className="docs-page">
      <PageHeading eyebrow="Foundations / Geometry" title="Space makes structure legible." lead="间距基于 4 像素节奏；圆角按承载对象分级；阴影只用于浮层与需要短暂抬升的元素。" />
      <section className="docs-geometry-block">
        <div className="docs-section-label"><h2>Spacing scale</h2><span>4 / 8 / core grid</span></div>
        <div className="docs-spacing-list">
          {spacingRows.map((row) => (
            <div key={row.step}><code>{row.step}</code><span className="docs-spacing-bar" style={{ width: `min(100%, calc(var(${row.token}) * 10))` }} /><code>{row.token}</code></div>
          ))}
        </div>
      </section>
      <section className="docs-geometry-block">
        <div className="docs-section-label"><h2>Radius & elevation</h2><span>shape follows role</span></div>
        <div className="docs-radius-grid">
          {radiusRows.map((row) => <div key={row.name}><span style={{ borderRadius: `var(--ax-radius-${row.name})` }}>{row.name}</span><small>{row.usage}</small></div>)}
        </div>
        <div className="docs-elevation-row">
          <div style={{ boxShadow: "var(--ax-shadow-xs)" }}>xs · 控件</div>
          <div style={{ boxShadow: "var(--ax-shadow-sm)" }}>sm · 菜单</div>
          <div style={{ boxShadow: "var(--ax-shadow-md)" }}>md · 提示</div>
          <div style={{ boxShadow: "var(--ax-shadow-lg)" }}>lg · 模态</div>
        </div>
      </section>
      <section className="docs-geometry-block">
        <div className="docs-section-label"><h2>Layout grid</h2><span>12 columns · calm rhythm</span></div>
        <div className="docs-grid-demo" aria-hidden="true">{Array.from({ length: 12 }, (_, index) => <i key={index} />)}</div>
      </section>
    </div>
  );
}

function MotionPage({ notify }: { notify: (label: string) => void }) {
  const [progress, setProgress] = useState(62);
  const [checked, setChecked] = useState(true);
  return (
    <div className="docs-page">
      <PageHeading eyebrow="Foundations / Motion & feedback" title="Feedback answers an action." lead="动效只解释状态变化、空间关系与操作结果。尊重 Reduced Motion，不用无意义的循环装饰干扰阅读。" />
      <div className="docs-motion-grid">
        <section className="docs-motion-card">
          <span className="docs-eyebrow">Duration & easing</span><h2>120 / 180 / 240 ms</h2>
          <p>统一使用 <code>cubic-bezier(0.2, 0, 0, 1)</code>。悬停响应最快，展开说明空间关系，进入和退出保持对称。</p>
          <div className="docs-motion-demo"><button type="button" className="docs-motion-token" onMouseEnter={() => notify("悬停反馈由 120 ms Token 驱动")}>Hover me</button><span /><i /></div>
        </section>
        <section className="docs-motion-card">
          <span className="docs-eyebrow">Control feedback</span><h2>状态可感知，也可恢复。</h2>
          <div className="docs-demo-stack">
            <Switch label="显示执行详情" checked={checked} onChange={(event) => setChecked(event.target.checked)} />
            <Progress value={progress} label="上传进度" />
            <div className="docs-actions"><Button size="sm" onClick={() => setProgress((value) => Math.max(0, value - 12))}>减少进度</Button><Button size="sm" variant="primary" onClick={() => setProgress((value) => Math.min(100, value + 12))}>推进进度</Button></div>
          </div>
        </section>
      </div>
      <section className="docs-feedback-matrix">
        <div className="docs-section-label"><h2>选择正确的反馈层级</h2><span>persistence follows consequence</span></div>
        <div className="docs-feedback-grid">
          <Alert tone="info" title="内联提示">解释当前区域的事实，内容仍在原位。</Alert>
          <Alert tone="warning" title="持续警告">需要处理但尚不阻断；不依赖自动消失的通知。</Alert>
          <Alert tone="danger" title="阻断错误">说明失败原因，并提供明确的恢复入口。</Alert>
          <Banner tone="brand" className="docs-feedback-banner"><Icon name="sparkles" /><span>页面级事件与上下文变化</span><Button size="xs" variant="ghost">查看</Button></Banner>
        </div>
        <div className="docs-state-row">
          <EmptyState title="还没有会话" description="开始一次提问，或从模板选择任务。" action={<Button size="sm" icon="plus">新建会话</Button>} />
          <div className="docs-loading-sample"><Skeleton width="45%" height="0.9rem" /><Skeleton width="82%" height="0.9rem" /><Skeleton width="68%" height="0.9rem" /><span><StatusIndicator tone="active">正在连接 <span className="ax-spinner" aria-hidden="true" /></StatusIndicator></span></div>
        </div>
      </section>
    </div>
  );
}

function AccessibilityPage() {
  return (
    <div className="docs-page">
      <PageHeading eyebrow="Foundations / Accessibility" title="Accessible by construction." lead="目标为 WCAG 2.2 AA。可访问名称、焦点可见性与状态语义是组件契约，不留给页面临时修补。" />
      <div className="docs-a11y-grid">
        {[
          ["色彩对比", "54 组语义前景/背景在浅色、深色与三个主题中全部通过自动校验。"],
          ["键盘路径", "Tab 顺序自然，对话框支持 Escape 与焦点返回，选择控件保留原生键盘行为。"],
          ["文本替代", "仅图标按钮必须有 label；状态同时使用文字或图形，不单靠颜色。"],
          ["响应与动效", "移动触控目标至少 44 像素，支持 reduced-motion 与 200% 缩放重排。"],
          ["表单关系", "Label、hint、error 与控件关联，错误使用 role=alert 且焦点保持可继续修改。"],
          ["安全渲染", "Markdown 和模型输出以文本或受控组件渲染，禁止不受信任的 HTML 注入。"],
        ].map(([title, body]) => <article key={title} className="docs-check"><Icon name="circle-check" /><div><h2>{title}</h2><p>{body}</p></div></article>)}
      </div>
      <section className="docs-focus-lab">
        <div>
          <span className="docs-eyebrow">Keyboard laboratory</span>
          <h2>按 Tab 检查焦点。</h2>
          <p>焦点环使用独立 <code>--ax-focus</code>，不依赖阴影。图标按钮的可访问名称与视觉 Tooltip 是两条独立要求。</p>
        </div>
        <div className="docs-focus-stage">
          <Button variant="primary">主要操作</Button>
          <Button>次要操作</Button>
          <IconButton icon="settings" label="打开设置" />
          <IconButton icon="more-horizontal" label="更多操作" variant="secondary" />
          <Field label="工单编号" hint="输入以 NF- 开头的编号" error="尚未找到对应工单"><Input defaultValue="NF-0029" invalid aria-describedby="issue" /></Field>
        </div>
      </section>
    </div>
  );
}

function ComponentPreview({ name }: { name: string }) {
  const [tab, setTab] = useState("overview");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [approved, setApproved] = useState<"idle" | "approved" | "rejected">("idle");
  if (name === "Button" || name === "IconButton" || name === "ButtonGroup") {
    return <div className="docs-preview-cluster"><Button variant="primary" icon="plus">新建任务</Button><Button variant="secondary">预览</Button><IconButton icon="settings" label="打开设置" /><Button variant="danger" icon="trash">删除</Button></div>;
  }
  if (name === "Input" || name === "Field" || name === "SearchInput" || name === "Textarea" || name === "Validation") {
    return <div className="docs-preview-form"><Field label="工作区名称" hint="用于本机项目与文件引用"><Input defaultValue="QUT Campus Ops" /></Field><Field label="问题描述" error="请至少输入 8 个字符"><Textarea defaultValue="无法连接" invalid /></Field></div>;
  }
  if (name === "Tabs") {
    return <Tabs label="示例视图" value={tab} onChange={setTab} items={[{ id: "overview", label: "概览", content: <p>当前视图展示真实筛选下的任务摘要。</p> }, { id: "activity", label: "活动", content: <p>活动按真实事件时间排序。</p> }, { id: "settings", label: "设置", content: <p>设置只在确认后保存。</p> }]} />;
  }
  if (name === "Dialog" || name === "AlertDialog") {
    return <><Button onClick={() => setDialogOpen(true)}>打开确认框</Button><Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} title="发布新的设计规则" footer={<><Button onClick={() => setDialogOpen(false)}>取消</Button><Button variant="primary" onClick={() => setDialogOpen(false)}>确认发布</Button></>}><p>发布后会更新组件目录和审计规则。此示例只演示本地交互，不会执行发布。</p></Dialog></>;
  }
  if (name === "ApprovalRequest" || name === "PermissionRequest") {
    return approved === "idle" ? <ApprovalRequest title="允许读取工作区中的两份文件？" onApprove={() => setApproved("approved")} onReject={() => setApproved("rejected")}>index.md 与 detail.md 将进入本轮上下文，授权仅限本次任务。</ApprovalRequest> : <Alert tone={approved === "approved" ? "success" : "info"} title={approved === "approved" ? "已记录本次授权" : "已拒绝并保持文件不可读"}>授权结果由业务服务确认，界面不会在超时后自行修改状态。</Alert>;
  }
  if (name === "ToolCall") {
    return <div className="docs-demo-stack"><ToolCall name="workspace.read_file" state="success" summary="index.md · 2.4 KB" detail="由运行时返回的公开摘要。" /><ToolCall name="kernel.validate" state="running" summary="校验命令参数" /><ToolCall name="provider.request" state="error" summary="连接超时" detail="可重试且保留原参数。" /></div>;
  }
  if (name === "DataTable" || name === "Table") {
    const rows = [{ id: "NF-1042", title: "宿舍无线频繁掉线", priority: "高", status: "处理中" }, { id: "NF-1039", title: "续费后权限未生效", priority: "普通", status: "已完成" }];
    return <DataTable caption="示例工单" rows={rows} rowKey={(row) => row.id} columns={[{ key: "id", header: "编号", cell: (row) => <code>{row.id}</code> }, { key: "title", header: "问题", cell: (row) => row.title }, { key: "priority", header: "优先级", cell: (row) => <Badge tone={row.priority === "高" ? "warning" : "neutral"}>{row.priority}</Badge> }, { key: "status", header: "状态", cell: (row) => <Badge tone={row.status === "已完成" ? "success" : "brand"}>{row.status}</Badge> }]} compact />;
  }
  if (name === "Composer") {
    return <Composer defaultValue="整理本周网络测速记录" hint="Enter 发送，Shift+Enter 换行；输入法组合期间不会误发送。" />;
  }
  if (name === "Accordion") {
    return <Accordion items={[{ id: "one", title: "什么时候使用 Drawer？", content: "当补充编辑需要保留主区上下文时。长时间复杂任务仍应使用独立页面。", open: true }, { id: "two", title: "为什么不用 Toast 做授权？", content: "授权需要明确对象、范围与后果，不能依赖自动消失的短暂提示。" }]} />;
  }
  if (name === "EmptyState") {
    return <EmptyState title="还没有符合条件的工单" description="调整筛选条件，或清除后查看全部工单。" action={<Button size="sm">清除筛选</Button>} />;
  }
  if (name === "Alert" || name === "Banner") {
    return <div className="docs-demo-stack"><Alert tone="info" title="内容来自运行时">提示摘要与真实状态保持一致。</Alert><Alert tone="danger" title="请求失败">保留输入并提供重试，而不是清空用户工作。</Alert></div>;
  }
  if (name === "Statistic" || name === "StatusIndicator" || name === "Badge" || name === "Tag") {
    return <div className="docs-preview-stats"><Statistic label="今日会话" value="1,284" delta="+8.2%" trend="up" /><Statistic label="平均首响应" value="1.42 s" delta="−0.18 s" trend="down" /><div className="docs-preview-cluster"><Badge tone="success">已完成</Badge><Badge tone="warning">待确认</Badge><StatusIndicator tone="active">在线</StatusIndicator></div></div>;
  }
  if (name === "Artifact" || name === "ArtifactViewer" || name === "FilePreview" || name === "ActionCard") {
    return <Artifact title="network-report.md" meta="Markdown · 14 KB · 刚刚生成" icon="file" actions={<Button size="xs">打开</Button>}><p>校园网诊断报告已生成，包含连接质量、丢包与建议。</p></Artifact>;
  }
  if (name === "Citation" || name === "KnowledgeCitation" || name === "SourceList") {
    return <div className="docs-demo-stack"><p>校园网终端需重新认证后才能恢复访问 <Citation index={1} href="#source" title="终端接入说明" /> <Citation index={2} href="#source" title="认证故障排查" /></p><SourceList items={[{ id: "1", title: "校园网终端接入说明", meta: "知识库 · 第 3 节" }, { id: "2", title: "认证故障排查", meta: "运维手册" }]} /></div>;
  }
  return <div className="docs-generic-preview"><Icon name="component" size={24} /><strong>{name}</strong><span>此预览使用 Axiom 的语义样式与状态契约。</span><Badge tone="brand">stable</Badge></div>;
}

function ComponentsPage({ selected, navigate }: { selected: string | undefined; navigate: (route: string) => void }) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<ComponentCategory | "all">("all");
  const [viewport, setViewport] = useState<"full" | "tablet" | "mobile">("full");
  const manifest = selected ? getComponent(selected) : undefined;
  if (selected && manifest) return <ComponentDetail manifest={manifest} viewport={viewport} onViewport={setViewport} navigate={navigate} />;
  const items = query.trim() ? searchComponents(query, category === "all" ? undefined : category) : componentCatalog.filter((item) => category === "all" || item.category === category);
  return (
    <div className="docs-page">
      <PageHeading eyebrow="Components" title={`${componentCatalog.length} contracts.<br/>One visual language.`} lead="组件数量不是目标。每个条目都声明用途、状态、可访问性要求与常见反例，并能按需加载给 Coding Agent。">
        <Input aria-label="搜索组件" placeholder="搜索 Button、approval、table…" prefix={<Icon name="search" size={16} />} value={query} onChange={(event) => setQuery(event.target.value)} />
      </PageHeading>
      <div className="docs-filter-row">
        <SegmentedControl label="组件类别" value={category} onChange={setCategory} options={[{ value: "all", label: "全部" }, ...Object.entries(categoryLabels).map(([value, label]) => ({ value: value as ComponentCategory, label }))]} />
        <span className="ax-text-muted">{items.length} 个结果</span>
      </div>
      <div className="docs-component-grid">
        {items.map((item, index) => (
          <button key={item.slug} type="button" className="docs-component-card" onClick={() => navigate(`components/${item.slug}`)}>
            <span className="docs-component-card__index">{String(index + 1).padStart(2, "0")}</span>
            <span className="docs-component-card__icon"><Icon name={componentIcon(item)} size={20} /></span>
            <strong>{item.name}</strong><p>{item.summary}</p>
            <span className="docs-component-card__meta"><Badge tone="neutral">{categoryLabels[item.category]}</Badge><Icon name="arrow-up-right" size={15} /></span>
          </button>
        ))}
      </div>
    </div>
  );
}

function componentIcon(item: ComponentManifest): Parameters<typeof Icon>[0]["name"] {
  if (item.category === "ai") return "sparkles";
  if (item.category === "data") return "table";
  if (item.category === "feedback") return "bell";
  if (item.category === "input") return "edit";
  if (item.category === "navigation") return "compass";
  if (item.category === "layout") return "layers";
  return "component";
}

function ComponentDetail({ manifest, viewport, onViewport, navigate }: { manifest: ComponentManifest; viewport: "full" | "tablet" | "mobile"; onViewport: (value: "full" | "tablet" | "mobile") => void; navigate: (route: string) => void }) {
  const authored = componentExamples[manifest.name];
  const props = authored?.props ?? [["className", "string", "—"], ["aria-label", "string", "按组件语义提供"], ["children / slot", "ReactNode / slot", "—"]] as Array<[string, string, string]>;
  const width = viewport === "mobile" ? "22rem" : viewport === "tablet" ? "48rem" : "100%";
  return (
    <div className="docs-page docs-component-detail">
      <Breadcrumb className="ax-breadcrumb" items={[{ label: "Components", href: "#/components" }, { label: manifest.name }]} />
      <PageHeading eyebrow={`${categoryLabels[manifest.category]} / ${manifest.status}`} title={manifest.name} lead={manifest.summary}>
        <Badge tone="brand">React + Vue</Badge>
      </PageHeading>
      <section className="docs-stage">
        <div className="docs-stage__bar"><span>Interactive specimen</span><SegmentedControl label="预览宽度" value={viewport} onChange={onViewport} options={[{ value: "mobile", label: "390" }, { value: "tablet", label: "768" }, { value: "full", label: "Full" }]} /></div>
        <div className="docs-stage__viewport" style={{ maxWidth: width }}>
          <div className={`docs-stage__canvas ax-root${viewport === "mobile" ? " docs-stage__canvas--mobile" : ""}`}><ComponentPreview name={manifest.name} /></div>
        </div>
      </section>
      <div className="docs-two-column">
        <section>
          <div className="docs-section-label"><h2>API</h2><span>{authored ? "typed usage" : "shared baseline · full props pending"}</span></div>
          <div className="docs-api-table"><table><thead><tr><th>Prop / Event</th><th>Type</th><th>Default</th></tr></thead><tbody>{props.map(([name, type, fallback]) => <tr key={name}><td><code>{name}</code></td><td>{type}</td><td><code>{fallback}</code></td></tr>)}</tbody></table></div>
        </section>
        <section>
          <div className="docs-section-label"><h2>Contract</h2><span>states & accessibility</span></div>
          <DescriptionList items={[{ label: "States", value: <span className="docs-chip-row">{manifest.states.map((state) => <Badge key={state} tone="neutral">{state}</Badge>)}</span> }, { label: "Accessibility", value: manifest.accessibility.join("；") }, { label: "Avoid", value: manifest.avoid }]} />
        </section>
      </div>
      <section className="docs-code-section"><div className="docs-section-label"><h2>Usage</h2><span>{authored ? "copy-ready" : "example pending"}</span></div>{authored ? <CodeSample react={authored.react} vue={authored.vue} /> : <Alert tone="warning" title="可复制示例待按真实 props 补齐">当前只提供实时交互预览与状态契约；为避免展示无法编译的伪代码，等 TypeScript 类型生成完整清单后再发布该条目的 React/Vue 示例。</Alert>}</section>
      <div className="docs-detail-nav"><Button variant="ghost" icon="arrow-left" onClick={() => navigate("components")}>返回组件目录</Button></div>
    </div>
  );
}

function AiPage({ notify }: { notify: (label: string) => void }) {
  const [draft, setDraft] = useState("");
  const [busy, setBusy] = useState(false);
  const [decision, setDecision] = useState<"waiting" | "approved" | "rejected">("waiting");
  const [streaming, setStreaming] = useState(true);
  const submit = (value: string) => { if (!value.trim() || busy) return; setBusy(true); notify("已记录本次提交（文档站不连接模型）"); setBusy(false); };
  return (
    <div className="docs-page">
      <PageHeading eyebrow="AI Native" title="The interface is a projection of runtime truth." lead="AI 组件把 Harness 的真实状态转成可扫描、可授权、可恢复的界面。没有运行时事件，就不显示进度；没有公开摘要，就不展示隐藏推理。" />
      <section className="docs-ai-runtime">
        <div className="docs-section-label"><h2>Runtime states</h2><span>14 explicit states · no timers</span></div>
        <div className="docs-runtime-grid">{runtimeStates.map(([state, label]) => <div key={state}><RuntimeStatus state={state as RuntimeState} /><code>{state}</code><span>{label}</span></div>)}</div>
      </section>
      <div className="docs-ai-grid">
        <section className="docs-ai-demo">
          <div className="docs-section-label"><h2>Conversation</h2><span>real projection</span></div>
          <div className="docs-chat-frame">
            <Message role="user" author="你">帮我检查当前网络，并整理一份可核对的结果。</Message>
            <Message role="assistant" author="DeepWork" meta={<Badge tone="brand"><span className="ax-spinner" aria-hidden="true" /> 正在执行</Badge>}>
              <StreamingText text="我先读取已授权的诊断上下文，再整理当前连接状态。" streaming={streaming} />
              <div className="docs-demo-stack"><ToolCall name="network.read_context" state="success" summary="读取当前设备连接上下文" detail="真实工具摘要会出现在这里。" /><ThinkingIndicator label="正在等待工具返回" /></div>
            </Message>
            <Composer value={draft} onValueChange={setDraft} onSubmit={submit} busy={busy} hint="Enter 发送 · Shift+Enter 换行" tools={<Badge tone="neutral">context · 14%</Badge>} footer={<Button size="xs" variant="ghost" onClick={() => setStreaming((value) => !value)}>{streaming ? "标记流结束" : "重新标记为流式"}</Button>} />
          </div>
        </section>
        <div className="docs-ai-side">
          <section><div className="docs-section-label"><h2>Approval stays visible</h2><span>not a toast</span></div>{decision === "waiting" ? <ApprovalRequest title="允许生成本地报告？" onApprove={() => setDecision("approved")} onReject={() => setDecision("rejected")}>目标路径：<code>outputs/network-report.md</code>。授权只对本次动作生效。</ApprovalRequest> : <Alert tone={decision === "approved" ? "success" : "info"} title={decision === "approved" ? "已允许本次动作" : "已拒绝本次动作"}>后续状态仍由运行时确认，组件不自行推断完成。</Alert>}</section>
          <section><div className="docs-section-label"><h2>Execution timeline</h2><span>event-backed</span></div><ExecutionTimeline steps={[{ id: "1", label: <span>读取诊断上下文</span>, state: "success", time: "09:41:02" }, { id: "2", label: <span>分析连接质量</span>, state: "running", detail: "只展示运行时提供的公开摘要", time: "09:41:03" }, { id: "3", label: <span>生成报告</span>, state: "pending" }]} /></section>
          <section><div className="docs-section-label"><h2>Plan & context</h2><span>known facts only</span></div><TaskPlan items={[{ id: "1", label: "读取已授权资源", state: "complete" }, { id: "2", label: "整理诊断结论", state: "running" }, { id: "3", label: "交付 Markdown 成果", state: "pending" }]} /><div className="docs-meter-row"><ContextUsage value={14800} limit={64000} /><TaskProgress label="任务进度" value={38} detail="来自运行时的已完成步骤" /></div></section>
        </div>
      </div>
      <ActionCard title="设计约束" description="这些约束被写入 Skill、组件类型和自动审计，而不是只停留在说明文档中。"><div className="docs-principle-inline"><Badge tone="danger">禁止前端定时器伪造执行</Badge><Badge tone="danger">禁止隐藏推理</Badge><Badge tone="danger">禁止自动批准默认值</Badge><Badge tone="success">只展示真实事件</Badge><Badge tone="success">授权可撤销并可恢复</Badge></div></ActionCard>
    </div>
  );
}

function GenerativePage() {
  const [lastAction, setLastAction] = useState("尚未触发动作");
  const registry = useMemo(() => new ActionRegistry().register("ticket.confirm", () => setLastAction("已调用业务注册的 ticket.confirm；真实审批由宿主完成")).register("ticket.reject", () => setLastAction("已调用业务注册的 ticket.reject")), []);
  const document: UiDocument = {
    version: PROTOCOL_VERSION,
    state: { ticket: { id: "NF-1042", title: "宿舍无线频繁掉线" } },
    root: {
      id: "root", type: "Stack", children: [
        { id: "heading", type: "Heading", props: { text: { $bind: "ticket.title" }, level: 2 } },
        { id: "status", type: "Badge", props: { label: "等待确认", tone: "warning" } },
        { id: "tool", type: "ToolCall", props: { name: "tickets.prepare_resolution", state: "waiting", summary: "准备结单动作，尚未执行" } },
        { id: "approval", type: "ApprovalRequest", props: { title: "确认完成工单 NF-1042？", detail: "确认后将关闭工单并写入业务日志。", approveAction: { action: "ticket.confirm" }, rejectAction: { action: "ticket.reject" } } },
      ],
    },
  } as UiDocument;
  return (
    <div className="docs-page">
      <PageHeading eyebrow="Intelligence / Generative UI" title="Structured data in. Trusted components out." lead="模型只能提交受限 UiDocument。Axiom 校验组件与 props、限制节点与深度，业务动作必须由宿主显式注册。" />
      <div className="docs-generative-grid">
        <section><div className="docs-section-label"><h2>Live renderer</h2><span>React · closed component map</span></div><div className="docs-stage__canvas ax-root"><AxiomDocumentView document={document} actions={registry} onActionError={(error) => setLastAction(error instanceof Error ? error.message : String(error))} /><p className="ax-text-muted docs-action-result" role="status">{lastAction}</p></div></section>
        <section><div className="docs-section-label"><h2>UiDocument</h2><span>axiom-ui/v1</span></div><CodeBlock language="json">{JSON.stringify(document, null, 2)}</CodeBlock></section>
      </div>
      <div className="docs-guardrail-grid">
        {[["白名单组件", "仅映射到已发布组件，不加载远程组件或任意 HTML。"], ["资源预算", "最多 120 节点、8 层深度，动作 ID 只允许受限字符。"], ["显式动作", "模型只能引用动作 ID，不能定义权限或执行逻辑。"], ["流式安全", "Patch 校验失败时保留原文档，不显示半损坏的界面。"], ["绑定白名单", "$bind 只读取只读状态路径，拒绝原型链键。"], ["审批与降级", "高风险动作由宿主确认；未知组件显示安全回退。"]].map(([title, body]) => <div key={title}><strong>{title}</strong><p>{body}</p></div>)}
      </div>
    </div>
  );
}

function AgentsPage({ copy }: { copy: (text: string, label: string) => void }) {
  return (
    <div className="docs-page">
      <PageHeading eyebrow="Intelligence / Agents" title="Context arrives in layers." lead="Skill 不把全部组件注入上下文。Agent 先读任务与主题，再按需查询 Token、组件契约、示例和审计规则；规则与安装版本一起校验。" />
      <div className="docs-two-column docs-agent-flow">
        <section>
          <div className="docs-section-label"><h2>Progressive loading</h2><span>L0 → L3</span></div>
          <Timeline items={[{ id: "l0", title: <strong>L0 · 触发与边界</strong>, detail: "识别产品主题，确认仓库边界与不可协商规则。", tone: "active" }, { id: "l1", title: <strong>L1 · 任务与目录</strong>, detail: "调用 axiom-ui components 或读取 catalog.json 的相关条目。" }, { id: "l2", title: <strong>L2 · 单组件契约</strong>, detail: "按需读取具体 props、状态、a11y 与示例。" }, { id: "l3", title: <strong>L3 · 变更与验证</strong>, detail: "完成修改后运行 audit，核对基线并保留真实位置。" }]} />
        </section>
        <section><div className="docs-section-label"><h2>Install for an agent</h2><span>checksummed</span></div><CodeBlock language="bash" copyable>{`axiom-ui sync --to ../deepwork-harness\naxiom-ui doctor\naxiom-ui audit src --baseline .axiom/audit-baseline.json`}</CodeBlock><Button variant="secondary" icon="copy" onClick={() => copy("axiom-ui sync --to ../your-app", "CLI 命令")}>复制同步命令</Button></section>
      </div>
      <section className="docs-audit-section">
        <div className="docs-section-label"><h2>Audit rules</h2><span>error · warning · suggestion</span></div>
        <div className="docs-audit-list">{auditRules.map((rule) => <div key={rule.id}><Badge tone={rule.level === "error" ? "danger" : rule.level === "warning" ? "warning" : "info"}>{rule.level}</Badge><code>{rule.id}</code><p>{rule.summary}</p></div>)}</div>
      </section>
    </div>
  );
}

function ThemesPage({ theme, setTheme, scheme, setScheme, density, setDensity }: { theme: ThemeName; setTheme: (value: ThemeName) => void; scheme: Scheme; setScheme: (value: Scheme) => void; density: Density; setDensity: (value: Density) => void }) {
  return (
    <div className="docs-page">
      <PageHeading eyebrow="System / Themes" title="One system. Distinct products." lead="产品主题显式启用并拥有独立语义、几何与兼容层。Axiom Default 服务文档和新产品；DeepWork 使用黑白灰；Netfree 严格锁定生产基线，不继承默认主题。" />
      <div className="docs-current-controls">
        <div><span>Color scheme</span><SegmentedControl label="颜色模式" value={scheme} onChange={setScheme} options={[{ value: "light", label: "Light" }, { value: "dark", label: "Dark" }]} /></div>
        <div><span>Density</span><SegmentedControl label="信息密度" value={density} onChange={setDensity} options={[{ value: "comfortable", label: "舒适" }, { value: "compact", label: "紧凑" }]} /></div>
      </div>
      <div className="docs-theme-grid">
        {themeMeta.map((item) => (
          <article key={item.id} className={`docs-theme-card${theme === item.id ? " is-selected" : ""}`}>
            <div className="docs-theme-card__head"><div><span>{item.id === "default" ? "Reference" : "Product theme"}</span><h2>{item.label}</h2><p>{item.statement}</p></div>{theme === item.id ? <Badge tone="brand">当前</Badge> : <Button size="sm" variant="secondary" onClick={() => setTheme(item.id)}>应用主题</Button>}</div>
            <div className="docs-theme-preview ax-root" data-axiom-theme={item.id} data-axiom-color-scheme={scheme}>
              <div className="docs-theme-preview__bar"><AxisMark size={20} /><span>{item.id === "netfree" ? "校园网智能服务" : item.id === "deepwork" ? "DeepWork" : "Axiom UI"}</span><Badge tone="brand">v0.1</Badge></div>
              <div className="docs-theme-preview__body"><div><strong>当前工作区</strong><p>语义层级在主题切换后保持一致。</p></div><div className="docs-actions"><Button size="sm" variant="primary">主要操作</Button><Button size="sm">次要操作</Button></div><div className="docs-swatches"><i style={{ background: "var(--ax-brand-solid)" }} /><i style={{ background: "var(--ax-success)" }} /><i style={{ background: "var(--ax-warning)" }} /><i style={{ background: "var(--ax-danger)" }} /><i style={{ background: "var(--ax-surface-muted)" }} /></div></div>
            </div>
          </article>
        ))}
      </div>
      <Alert tone="info" title="主题切换是可验证的契约">每个主题在浅色和深色下都运行同一组 54 组对比度校验。产品只声明映射与密度，不在页面里复制配色。</Alert>
    </div>
  );
}

export function App() {
  const [route, setRoute] = useState(readHash);
  const [theme, setThemeState] = useState<ThemeName>(() => (localStorage.getItem("axiom-theme") as ThemeName) || "default");
  const [scheme, setSchemeState] = useState<Scheme>(() => (localStorage.getItem("axiom-scheme") as Scheme) || "light");
  const [density, setDensityState] = useState<Density>(() => (localStorage.getItem("axiom-density") as Density) || "comfortable");
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [navOpen, setNavOpen] = useState(false);
  const [toasts, setToasts] = useState<Array<{ id: string; title: string; tone?: "success" | "info" }>>([]);
  const searchRef = useRef<HTMLInputElement>(null);
  const shortcut = isMac() ? "⌘K" : "Ctrl K";

  const navigate = (next: string) => { window.location.hash = `#/${next}`; setRoute(next); setNavOpen(false); setSearchOpen(false); setQuery(""); window.scrollTo({ top: 0, behavior: "auto" }); };
  const notify = (title: string, tone: "success" | "info" = "info") => {
    const id = `${Date.now()}-${Math.random()}`;
    setToasts((current) => [...current.slice(-2), { id, title, tone }]);
    window.setTimeout(() => setToasts((current) => current.filter((item) => item.id !== id)), 3200);
  };
  const copy = (text: string, label: string) => {
    void navigator.clipboard?.writeText(text).then(() => notify(`已复制 ${label}`, "success")).catch(() => notify(`无法访问剪贴板：${text}`));
  };
  const setTheme = (value: ThemeName) => { setThemeState(value); localStorage.setItem("axiom-theme", value); };
  const setScheme = (value: Scheme) => { setSchemeState(value); localStorage.setItem("axiom-scheme", value); };
  const setDensity = (value: Density) => { setDensityState(value); localStorage.setItem("axiom-density", value); };

  useEffect(() => {
    const onHash = () => setRoute(readHash());
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);
  useEffect(() => {
    document.documentElement.dataset.axiomTheme = theme;
    document.documentElement.dataset.axiomColorScheme = scheme;
    document.documentElement.dataset.axiomDensity = density;
  }, [theme, scheme, density]);
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") { event.preventDefault(); setSearchOpen(true); }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);
  useEffect(() => { if (searchOpen) window.setTimeout(() => searchRef.current?.focus(), 30); }, [searchOpen]);

  const searchResults = useMemo(() => {
    const clean = query.trim().toLowerCase();
    const pageHits = navItems.filter((item) => !clean || item.label.toLowerCase().includes(clean) || item.id.includes(clean)).map((item) => ({ kind: "page" as const, id: item.id, title: item.label, summary: item.group ?? "Axiom UI" }));
    const componentHits = searchComponents(query).slice(0, 12).map((item) => ({ kind: "component" as const, id: `components/${item.slug}`, title: item.name, summary: item.summary }));
    return [...pageHits, ...componentHits].slice(0, 16);
  }, [query]);

  const content = (() => {
    if (route === "foundations/colors") return <ColorsPage copy={copy} />;
    if (route === "foundations/typography") return <TypographyPage />;
    if (route === "foundations/geometry") return <GeometryPage />;
    if (route === "foundations/motion") return <MotionPage notify={notify} />;
    if (route === "foundations/accessibility") return <AccessibilityPage />;
    if (route === "components" || route.startsWith("components/")) return <ComponentsPage selected={route.startsWith("components/") ? route.slice("components/".length) : undefined} navigate={navigate} />;
    if (route === "ai") return <AiPage notify={notify} />;
    if (route === "generative") return <GenerativePage />;
    if (route === "agents") return <AgentsPage copy={copy} />;
    if (route === "themes") return <ThemesPage theme={theme} setTheme={setTheme} scheme={scheme} setScheme={setScheme} density={density} setDensity={setDensity} />;
    return <OverviewPage navigate={navigate} />;
  })();
  const currentLabel = route.startsWith("components/") ? getComponent(route.slice("components/".length))?.name ?? "Components" : navItems.find((item) => item.id === route)?.label ?? "Overview";

  return (
    <div className="docs-shell ax-root">
      <a className="docs-skip" href="#docs-main">跳到主要内容</a>
      <header className="docs-topbar">
        <div className="docs-topbar__start">
          <IconButton className="docs-menu-toggle" icon="menu" label="打开导航" variant="ghost" onClick={() => setNavOpen(true)} />
          <button type="button" className="docs-brand" onClick={() => navigate("overview")} aria-label="Axiom UI 首页"><AxisMark /><span><strong>Axiom UI</strong><small>Design from First Principles.</small></span></button>
        </div>
        <button type="button" className="docs-search-trigger" onClick={() => setSearchOpen(true)}><Icon name="search" size={16} /><span>搜索组件、Token 与规范</span><Kbd>{shortcut}</Kbd></button>
        <div className="docs-topbar__controls">
          <label className="docs-control-select"><span className="ax-sr-only">切换产品主题</span><Select value={theme} onChange={(event) => setTheme(event.target.value as ThemeName)} aria-label="切换产品主题">{themeMeta.map((item) => <option key={item.id} value={item.id}>{item.label}</option>)}</Select></label>
          <IconButton icon={scheme === "light" ? "moon" : "sun"} label={scheme === "light" ? "切换深色模式" : "切换浅色模式"} variant="ghost" onClick={() => setScheme(scheme === "light" ? "dark" : "light")} />
        </div>
      </header>

      <aside className={`docs-nav${navOpen ? " is-open" : ""}`} aria-label="文档导航">
        <div className="docs-nav__mobile-head"><span>导航</span><IconButton icon="x" label="关闭导航" variant="ghost" onClick={() => setNavOpen(false)} /></div>
        {["", "Foundations", "Components", "Intelligence", "System"].map((group) => (
          <nav key={group || "root"} className="docs-nav__group" aria-label={group || "概览"}>
            {group ? <span className="docs-nav__label">{group}</span> : null}
            {navItems.filter((item) => (item.group ?? "") === group).map((item) => <button key={item.id} type="button" className={`docs-nav__item${route === item.id || (item.id === "components" && route.startsWith("components/")) ? " is-active" : ""}`} aria-current={route === item.id ? "page" : undefined} onClick={() => navigate(item.id)}>{item.label}<span>{navCount(item.id)}</span></button>)}
          </nav>
        ))}
        <div className="docs-nav__footer"><span>Local reference</span><code>v0.1.0 · schema 1.0</code></div>
      </aside>
      {navOpen ? <button type="button" className="docs-nav-backdrop" aria-label="关闭导航" onClick={() => setNavOpen(false)} /> : null}

      <main id="docs-main" className="docs-main" tabIndex={-1}>
        <div className="docs-crumb"><span>Axiom UI</span><Icon name="chevron-right" size={13} /><span>{currentLabel}</span></div>
        {content}
      </main>
      <footer className="docs-footer"><AxisMark size={20} /><span>Design from First Principles · 从第一性原理出发，构建设计秩序。</span><span>{componentCatalog.length} components · 3 themes · React + Vue</span></footer>

      <Dialog open={searchOpen} onClose={() => setSearchOpen(false)} title="搜索 Axiom UI" className="docs-search-dialog">
        <Input ref={searchRef} aria-label="搜索内容" placeholder="输入组件名、Token 或规范…" prefix={<Icon name="search" size={16} />} value={query} onChange={(event) => setQuery(event.target.value)} />
        <div className="docs-search-results" role="listbox" aria-label="搜索结果">
          {searchResults.map((item) => <button key={`${item.kind}-${item.id}`} type="button" role="option" onClick={() => navigate(item.id)}><span><Badge tone={item.kind === "component" ? "brand" : "neutral"}>{item.kind === "component" ? "组件" : "页面"}</Badge><strong>{item.title}</strong></span><small>{item.summary}</small></button>)}
          {searchResults.length === 0 ? <EmptyState title="没有匹配项" description="换一个关键词，或打开完整组件目录。" /> : null}
        </div>
        <div className="docs-search-hint"><span><Kbd>Esc</Kbd> 关闭</span><span><Kbd>Enter</Kbd> 打开</span></div>
      </Dialog>
      <ToastRegion messages={toasts} onDismiss={(id) => setToasts((current) => current.filter((item) => item.id !== id))} />
    </div>
  );
}

function navCount(id: string): string {
  if (id === "components") return String(componentCatalog.length);
  if (id === "themes") return "3";
  if (id === "agents") return "9 rules";
  return "";
}
