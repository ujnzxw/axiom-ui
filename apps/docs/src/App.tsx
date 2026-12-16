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
  CommandPalette,
  Composer,
  ContextMenu,
  ContextUsage,
  DataTable,
  DateRangePicker,
  DescriptionList,
  Dialog,
  EmptyState,
  ExecutionTimeline,
  Field,
  HoverCard,
  Icon,
  IconButton,
  Input,
  Kbd,
  Link,
  Message,
  Popover,
  Progress,
  RuntimeStatus,
  RichTextEditor,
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
  TreeSelect,
  Typography,
  VirtualDataGrid,
  type RuntimeState,
} from "@ujnzxw/axiom-react";
import { ICON_NAMES } from "@ujnzxw/axiom-icons";
import { LineChart } from "@ujnzxw/axiom-charts/react";
import { ActionRegistry, PROTOCOL_VERSION, type UiDocument } from "@ujnzxw/axiom-json-render";
import { AxiomDocumentView } from "@ujnzxw/axiom-json-render/react";
import { createTheme, validateTheme } from "@ujnzxw/axiom-tokens";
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
import SearchFilterPattern from "./examples/patterns/SearchFilterPattern.js";
import ApprovalPattern from "./examples/patterns/ApprovalPattern.js";
import SetupPattern from "./examples/patterns/SetupPattern.js";
import FileSelectionPattern from "./examples/patterns/FileSelectionPattern.js";
import CommandShortcutPattern from "./examples/patterns/CommandShortcutPattern.js";
import NotificationTriagePattern from "./examples/patterns/NotificationTriagePattern.js";
import ReviewDecisionPattern from "./examples/patterns/ReviewDecisionPattern.js";
import WorkspaceLayoutPattern from "./examples/patterns/WorkspaceLayoutPattern.js";
import searchSource from "./examples/patterns/SearchFilterPattern.tsx?raw";
import approvalSource from "./examples/patterns/ApprovalPattern.tsx?raw";
import setupSource from "./examples/patterns/SetupPattern.tsx?raw";
import fileSelectionSource from "./examples/patterns/FileSelectionPattern.tsx?raw";
import commandShortcutSource from "./examples/patterns/CommandShortcutPattern.tsx?raw";
import notificationTriageSource from "./examples/patterns/NotificationTriagePattern.tsx?raw";
import reviewDecisionSource from "./examples/patterns/ReviewDecisionPattern.tsx?raw";
import workspaceLayoutSource from "./examples/patterns/WorkspaceLayoutPattern.tsx?raw";
import patternsCss from "./examples/patterns/patterns.css?raw";
import LoginTemplate from "./examples/templates/LoginTemplate.js";
import WorkspaceTemplate from "./examples/templates/WorkspaceTemplate.js";
import DashboardTemplate from "./examples/templates/DashboardTemplate.js";
import SettingsTemplate from "./examples/templates/SettingsTemplate.js";
import LibraryTemplate from "./examples/templates/LibraryTemplate.js";
import AgentTemplate from "./examples/templates/AgentTemplate.js";
import AdminTemplate from "./examples/templates/AdminTemplate.js";
import MobileTemplate from "./examples/templates/MobileTemplate.js";
import CollectionTemplate from "./examples/templates/CollectionTemplate.js";
import MasterDetailTemplate from "./examples/templates/MasterDetailTemplate.js";
import DetailTemplate from "./examples/templates/DetailTemplate.js";
import ActivityTemplate from "./examples/templates/ActivityTemplate.js";
import EditorTemplate from "./examples/templates/EditorTemplate.js";
import AnalyticsTemplate from "./examples/templates/AnalyticsTemplate.js";
import KnowledgeWorkspaceTemplate from "./examples/templates/KnowledgeWorkspaceTemplate.js";
import ReviewWorkspaceTemplate from "./examples/templates/ReviewWorkspaceTemplate.js";
import NotificationInboxTemplate from "./examples/templates/NotificationInboxTemplate.js";
import loginSource from "./examples/templates/LoginTemplate.tsx?raw";
import workspaceSource from "./examples/templates/WorkspaceTemplate.tsx?raw";
import dashboardSource from "./examples/templates/DashboardTemplate.tsx?raw";
import settingsSource from "./examples/templates/SettingsTemplate.tsx?raw";
import librarySource from "./examples/templates/LibraryTemplate.tsx?raw";
import agentSource from "./examples/templates/AgentTemplate.tsx?raw";
import adminSource from "./examples/templates/AdminTemplate.tsx?raw";
import mobileSource from "./examples/templates/MobileTemplate.tsx?raw";
import collectionSource from "./examples/templates/CollectionTemplate.tsx?raw";
import masterDetailSource from "./examples/templates/MasterDetailTemplate.tsx?raw";
import detailSource from "./examples/templates/DetailTemplate.tsx?raw";
import activitySource from "./examples/templates/ActivityTemplate.tsx?raw";
import editorSource from "./examples/templates/EditorTemplate.tsx?raw";
import analyticsSource from "./examples/templates/AnalyticsTemplate.tsx?raw";
import knowledgeWorkspaceSource from "./examples/templates/KnowledgeWorkspaceTemplate.tsx?raw";
import reviewWorkspaceSource from "./examples/templates/ReviewWorkspaceTemplate.tsx?raw";
import notificationInboxSource from "./examples/templates/NotificationInboxTemplate.tsx?raw";
import templatesCss from "./examples/templates/templates.css?raw";
import { primitiveHex } from "./colorValues.js";
import { AdvancedPreview } from "./AdvancedPreview.js";

type ThemeName = "default" | "monochrome" | "sand" | "slate";
type Scheme = "light" | "dark";
type Density = "comfortable" | "compact" | "spacious";

const themeMeta: Array<{ id: ThemeName; label: string; statement: string }> = [
  { id: "default", label: "Default", statement: "苹果灰表面、Indigo 交互主色、AI Violet 强调与克制的语义状态色。" },
  { id: "monochrome", label: "Monochrome", statement: "纯黑白灰表面，只让必要状态保留色彩。" },
  { id: "sand", label: "Sand", statement: "带暖意的阅读表面，适合长文与知识工作。" },
  { id: "slate", label: "Slate", statement: "清冷的蓝灰表面，适合技术工具与数据界面。" },
];

const categoryLabels: Record<ComponentCategory, string> = {
  foundation: "基础",
  input: "输入",
  navigation: "导航",
  layout: "布局",
  feedback: "反馈",
  data: "数据",
  ai: "AI Native",
  visualization: "数据可视化",
  content: "内容展示",
  workspace: "工作区",
  knowledge: "知识界面",
  review: "审阅",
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
          <Badge tone="brand">Axiom UI · v0.2.0</Badge>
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
          <p>文档站、React 与 Vue 共享同一份 CSS 契约。宿主主题只替换语义映射，不复制组件。</p>
          <div className="docs-inline-links">
            <Link href="#/themes" onClick={(event) => { event.preventDefault(); navigate("themes"); }}>切换预设主题</Link>
            <Link href="#/agents" onClick={(event) => { event.preventDefault(); navigate("agents"); }}>查看 Agent 工作流</Link>
          </div>
        </div>
        <CodeBlock language="bash">{`pnpm add ./releases/ujnzxw-axiom-tokens-0.2.0.tgz \\\n  ./releases/ujnzxw-axiom-css-0.2.0.tgz \\\n  ./releases/ujnzxw-axiom-react-0.2.0.tgz`}</CodeBlock>
      </section>
    </div>
  );
}

let colorProbe: HTMLCanvasElement | undefined;

function resolvedColorToHex(value: string): string {
  if (typeof document === "undefined") return value;
  colorProbe ??= document.createElement("canvas");
  colorProbe.width = 1;
  colorProbe.height = 1;
  const context = colorProbe.getContext("2d", { willReadFrequently: true });
  if (!context) return value;
  context.clearRect(0, 0, 1, 1);
  context.fillStyle = value;
  context.fillRect(0, 0, 1, 1);
  const [red, green, blue, alpha] = context.getImageData(0, 0, 1, 1).data;
  const channel = (part: number | undefined) => (part ?? 0).toString(16).padStart(2, "0");
  return "#" + channel(red) + channel(green) + channel(blue) + (alpha === 255 ? "" : channel(alpha));
}

function ColorTokenCard({ entry, copy, theme, scheme }: { entry: { name: string; label: string; description: string }; copy: (text: string, label: string) => void; theme: ThemeName; scheme: Scheme }) {
  const swatch = useRef<HTMLSpanElement>(null);
  const [value, setValue] = useState("");
  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      if (!swatch.current) return;
      setValue(resolvedColorToHex(getComputedStyle(swatch.current).backgroundColor));
    });
    return () => window.cancelAnimationFrame(frame);
  }, [entry.name, theme, scheme]);
  return (
    <button type="button" className="docs-token" onClick={() => copy("var(--ax-" + entry.name + ")", entry.name)}>
      <span ref={swatch} className="docs-token__swatch" style={{ background: "var(--ax-" + entry.name + ")" }} />
      <span className="docs-token__copy"><strong>{entry.label}</strong><code>--ax-{entry.name}</code><code className="docs-token__value">{value || "…"}</code><small>{entry.description}</small></span>
      <Icon name="copy" size={14} />
    </button>
  );
}

function ColorsPage({ copy, theme, scheme }: { copy: (text: string, label: string) => void; theme: ThemeName; scheme: Scheme }) {
  const [query, setQuery] = useState("");
  const normalized = query.trim().toLowerCase();
  const groups = semanticGroups.map((group) => ({
    ...group,
    entries: group.entries.filter((entry) => !normalized || `${entry.name} ${entry.label} ${entry.description}`.toLowerCase().includes(normalized)),
  })).filter((group) => group.entries.length > 0);
  return (
    <div className="docs-page">
      <PageHeading eyebrow="Foundations / Color" title="Color is relationship." lead="颜色先表达层级、状态与关系，再表达品牌。默认预设使用苹果灰结构、Indigo 交互主色与 AI Violet 强调色，主题切换只改变映射。">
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
              {group.entries.map((entry) => <ColorTokenCard key={entry.name} entry={entry} copy={copy} theme={theme} scheme={scheme} />)}
            </div>
          </section>
        ))}
      </div>
      <section className="docs-ramp-section">
        <div className="docs-section-label"><h2>OKLCH primitives</h2><span>色阶只作为语义映射的原料</span></div>
        {["indigo", "neutral", "accent-violet", "status-green", "status-yellow", "status-red", "status-blue", "grayscale"].map((family) => (
          <div key={family} className="docs-ramp">
            <span>{family}</span>
            <div>{Array.from({ length: 12 }, (_, index) => {
              const step = String(index + 1);
              const value = primitiveHex[family]?.[step] ?? "";
              return <span key={step} className="docs-ramp__step" title={family + " " + step + " · " + value}><i style={{ background: "var(--ax-color-" + family + "-" + step + ")" }} /><code>{value.toLowerCase()}</code></span>;
            })}</div>
          </div>
        ))}
      </section>
    </div>
  );
}

function IconsPage({ copy }: { copy: (text: string, label: string) => void }) {
  const [query, setQuery] = useState("");
  const needle = query.trim().toLowerCase();
  const visible = ICON_NAMES.filter((name) => !needle || name.includes(needle));
  return (
    <div className="docs-page">
      <PageHeading eyebrow="Foundations / Icons" title="A shared vocabulary for action." lead="统一的 24×24 图标网格、可访问名称与当前文本色继承。覆盖基础操作、文件、数据、状态、协作和 AI 执行语义，可在 React、Vue 与静态 SVG 输出间共用。">
        <Input aria-label="查询图标" placeholder="查询 calendar、filter、trace…" prefix={<Icon name="search" size={16} />} value={query} onChange={(event) => setQuery(event.target.value)} />
      </PageHeading>
      <div className="docs-icon-summary"><Badge tone="brand">{ICON_NAMES.length} icons</Badge><span>点击图标复制规范名称</span></div>
      {visible.length ? (
        <div className="docs-icon-grid">
          {visible.map((name) => (
            <button key={name} type="button" className="docs-icon-tile" title={"复制 " + name} onClick={() => copy(name, name)}>
              <span><Icon name={name} size={22} /></span>
              <code>{name}</code>
            </button>
          ))}
        </div>
      ) : (
        <EmptyState title="没有匹配的图标" description="尝试 action、file、network 或其他英文名称。" action={<Button size="sm" onClick={() => setQuery("")}>清除搜索</Button>} />
      )}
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
        <div className="docs-section-label"><h2>Squircle & inset treatments</h2><span>continuous shape · graceful fallback</span></div>
        <div className="docs-shape-grid">
          <div><span className="ax-squircle">Squircle</span><small>支持 <code>corner-shape</code> 时使用连续曲率，旧浏览器保留圆角降级。</small></div>
          <div><span className="ax-radius-circle">Circle</span><small><code>--ax-radius-circle</code> 用于头像、状态点与圆形工具。</small></div>
          <div><span style={{ boxShadow: "var(--ax-shadow-inset-subtle)" }}>Inset subtle</span><small>内嵌边界与凹陷表面，不模拟浮层高度。</small></div>
          <div><span style={{ boxShadow: "var(--ax-shadow-invalid)" }}>Error inset</span><small>错误字段的内边界，颜色之外仍保留错误文本。</small></div>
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
          ["色彩对比", "语义前景与背景在四个预设的浅色和深色模式下全部通过自动校验。"],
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
          <Field label="请求编号" hint="输入以 REQ- 开头的编号" error="尚未找到对应请求"><Input defaultValue="REQ-0029" invalid aria-describedby="issue" /></Field>
        </div>
      </section>
    </div>
  );
}

const virtualRows = Array.from({ length: 10000 }, (_, index) => ({ id: "ROW-" + String(index + 1).padStart(5, "0"), name: "研究资料 " + (index + 1), owner: ["林澄", "周宁", "沈言"][index % 3], state: index % 4 === 0 ? "已完成" : "进行中" }));

function ComponentPreview({ name }: { name: string }) {
  const [tab, setTab] = useState("overview");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [commandOpen, setCommandOpen] = useState(false);
  const [approved, setApproved] = useState<"idle" | "approved" | "rejected">("idle");
  if (name === "Button" || name === "IconButton" || name === "ButtonGroup") {
    return <div className="docs-preview-cluster"><Button variant="primary" icon="plus">新建任务</Button><Button variant="secondary">预览</Button><IconButton icon="settings" label="打开设置" /><Button variant="danger" icon="trash">删除</Button></div>;
  }
  if (name === "Input" || name === "Field" || name === "SearchInput" || name === "Textarea" || name === "Validation") {
    return <div className="docs-preview-form"><Field label="工作区名称" hint="用于本机项目与文件引用"><Input defaultValue="Northstar Ledger" /></Field><Field label="问题描述" error="请至少输入 8 个字符"><Textarea defaultValue="无法连接" invalid /></Field></div>;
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
    return <div className="docs-demo-stack"><ToolCall name="library.read_file" state="success" summary="index.md · 2.4 KB" detail="由运行时返回的公开摘要。" /><ToolCall name="workflow.validate" state="running" summary="校验步骤参数" /><ToolCall name="service.request" state="error" summary="请求超时" detail="可重试且保留原参数。" /></div>;
  }
  if (name === "DataTable" || name === "Table") {
    const rows = [{ id: "NF-1042", title: "年度预算复核", priority: "高", status: "处理中" }, { id: "NF-1039", title: "采购申请待确认", priority: "普通", status: "已完成" }];
    return <DataTable caption="示例请求" rows={rows} rowKey={(row) => row.id} columns={[{ key: "id", header: "编号", cell: (row) => <code>{row.id}</code> }, { key: "title", header: "问题", cell: (row) => row.title }, { key: "priority", header: "优先级", cell: (row) => <Badge tone={row.priority === "高" ? "warning" : "neutral"}>{row.priority}</Badge> }, { key: "status", header: "状态", cell: (row) => <Badge tone={row.status === "已完成" ? "success" : "brand"}>{row.status}</Badge> }]} compact />;
  }
  if (name === "Composer") {
    return <Composer defaultValue="整理本季度研究笔记" hint="Enter 发送，Shift+Enter 换行；输入法组合期间不会误发送。" />;
  }
  if (name === "Accordion") {
    return <Accordion items={[{ id: "one", title: "什么时候使用 Drawer？", content: "当补充编辑需要保留主区上下文时。长时间复杂任务仍应使用独立页面。", open: true }, { id: "two", title: "为什么不用 Toast 做授权？", content: "授权需要明确对象、范围与后果，不能依赖自动消失的短暂提示。" }]} />;
  }
  if (name === "Popover") {
    return <Popover trigger={<Button>打开筛选说明</Button>} label="视图说明"><div className="ax-stack ax-stack--sm"><strong>当前视图只显示进行中的任务</strong><p className="ax-text-muted">外部点击或 Escape 会关闭浮层，并把焦点还给按钮。</p></div></Popover>;
  }
  if (name === "HoverCard") {
    return <HoverCard trigger={<Button variant="secondary">悬浮或聚焦查看版本</Button>}><div className="ax-stack ax-stack--sm"><strong>Axiom UI 0.2.0</strong><p className="ax-text-muted">延迟出现，移动指针或按 Escape 即可关闭。</p></div></HoverCard>;
  }
  if (name === "ContextMenu") {
    return <ContextMenu label="项目操作" items={[{ id: "copy", label: "复制链接", icon: "copy", onSelect: () => undefined }, { id: "rename", label: "重命名", icon: "file", onSelect: () => undefined }, { id: "delete", label: "删除项目", icon: "trash", danger: true, onSelect: () => undefined }]}><div className="ax-card ax-card__body">在此区域点击右键，或聚焦后按 Shift+F10。</div></ContextMenu>;
  }
  if (name === "CommandPalette") {
    return <><Button variant="primary" icon="search" onClick={() => setCommandOpen(true)}>打开命令面板</Button><CommandPalette open={commandOpen} onClose={() => setCommandOpen(false)} commands={[{ id: "new", label: "新建项目", description: "创建一个空白工作区", icon: "plus", group: "项目", shortcut: "⌘N", onSelect: () => undefined }, { id: "copy", label: "复制当前视图链接", description: "复制可分享的只读地址", icon: "copy", group: "视图", keywords: ["share", "复制"], onSelect: () => undefined }, { id: "disabled", label: "归档全部项目", description: "当前权限不可用", group: "危险操作", disabled: true, onSelect: () => undefined }]} /></>;
  }
  if (name === "DateRangePicker") {
    return <DateRangePicker defaultValue={{ start: "2026-12-16", end: "2026-12-20" }} min="2026-12-01" max="2027-01-31" />;
  }
  if (name === "TreeSelect") {
    return <TreeSelect defaultValue="insights" nodes={[{ id: "workspace", label: "研究工作区", children: [{ id: "notes", label: "阅读笔记" }, { id: "insights", label: "洞察与结论", children: [{ id: "draft", label: "待验证假设" }] }] }, { id: "archive", label: "归档", disabled: true }]} />;
  }
  if (name === "VirtualDataGrid") {
    return <VirtualDataGrid rows={virtualRows} rowHeight={36} height={240} rowKey={(row) => row.id} columns={[{ key: "id", header: "编号", width: 112 }, { key: "name", header: "名称" }, { key: "owner", header: "负责人", width: 92 }, { key: "state", header: "状态", width: 88, cell: (row) => <Badge tone={row.state === "已完成" ? "success" : "brand"}>{row.state}</Badge> }]} />;
  }
  if (name === "RichTextEditor") {
    return <RichTextEditor defaultValue={"<p>把复杂工作整理成<strong>清晰、可执行</strong>的下一步。</p><ul><li>粘贴时只保留纯文本</li><li>输出只包含经过白名单净化的格式</li></ul>"} onChange={() => undefined} />;
  }
  if (name === "EmptyState") {
    return <EmptyState title="还没有符合条件的请求" description="调整筛选条件，或清除后查看全部请求。" action={<Button size="sm">清除筛选</Button>} />;
  }
  if (name === "Alert" || name === "Banner") {
    return <div className="docs-demo-stack"><Alert tone="info" title="内容来自运行时">提示摘要与真实状态保持一致。</Alert><Alert tone="danger" title="请求失败">保留输入并提供重试，而不是清空用户工作。</Alert></div>;
  }
  if (name === "Statistic" || name === "StatusIndicator" || name === "Badge" || name === "Tag") {
    return <div className="docs-preview-stats"><Statistic label="今日任务" value="1,284" delta="+8.2%" trend="up" /><Statistic label="平均处理时间" value="1.42 s" delta="−0.18 s" trend="down" /><div className="docs-preview-cluster"><Badge tone="success">已完成</Badge><Badge tone="warning">待确认</Badge><StatusIndicator tone="active">在线</StatusIndicator></div></div>;
  }
  if (name === "Artifact" || name === "ArtifactViewer" || name === "FilePreview" || name === "ActionCard") {
    return <Artifact title="reading-summary.md" meta="Markdown · 14 KB · 刚刚生成" icon="file" actions={<Button size="xs">打开</Button>}><p>文档摘要已生成，包含三个章节与可追溯引用。</p></Artifact>;
  }
  if (name === "Citation" || name === "KnowledgeCitation" || name === "SourceList") {
    return <div className="docs-demo-stack"><p>读者需要完成身份确认后才能继续访问 <Citation index={1} href="#source" title="身份确认说明" /> <Citation index={2} href="#source" title="访问恢复指南" /></p><SourceList items={[{ id: "1", title: "身份确认说明", meta: "知识库 · 第 3 节" }, { id: "2", title: "访问恢复指南", meta: "运维手册" }]} /></div>;
  }
  return <AdvancedPreview name={name} />;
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
      <section className="docs-code-section docs-capability-provenance">
        <div className="docs-section-label"><h2>Capability provenance</h2><span>source · coverage · limits</span></div>
        <DescriptionList items={[
          { label: "Package", value: <code>{manifest.packageName} · {manifest.vuePackageName}</code> },
          { label: "Themes", value: manifest.themes.join(" · ") },
          { label: "Source", value: manifest.source },
          { label: "Research basis", value: manifest.research },
          { label: "Headless / primitives", value: manifest.headless },
          { label: "Documentation", value: manifest.docs },
          { label: "Tests", value: manifest.tests.join("；") },
          { label: "Consumer migration", value: manifest.consumerMigration },
          { label: "Known limit", value: manifest.limitations },
        ]} />
      </section>
      <section className="docs-code-section"><div className="docs-section-label"><h2>Usage</h2><span>{authored ? "copy-ready" : "typed import starter"}</span></div>{authored ? <CodeSample react={authored.react} vue={authored.vue} /> : <><CodeSample react={`import { ${manifest.name} } from "${manifest.packageName}";`} vue={`import { Axiom${manifest.name} } from "${manifest.vuePackageName}";`} /><Alert tone="info" title="组合参数以上方实时示例为准">完整 props 由包的 TypeScript 声明提供。此条目保持 beta 直到真实浏览器视觉验证与消费者迁移均完成。</Alert></>}</section>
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
            <Message role="user" author="你">帮我汇总已授权资料，并整理一份可核对的结果。</Message>
            <Message role="assistant" author="Axiom Assistant" meta={<Badge tone="brand"><span className="ax-spinner" aria-hidden="true" /> 正在执行</Badge>}>
              <StreamingText text="我先读取已授权的资料范围，再整理当前任务状态。" streaming={streaming} />
              <div className="docs-demo-stack"><ToolCall name="library.read_context" state="success" summary="读取本次任务上下文" detail="真实工具摘要会出现在这里。" /><ThinkingIndicator label="正在等待工具返回" /></div>
            </Message>
            <Composer value={draft} onValueChange={setDraft} onSubmit={submit} busy={busy} hint="Enter 发送 · Shift+Enter 换行" tools={<Badge tone="neutral">context · 14%</Badge>} footer={<Button size="xs" variant="ghost" onClick={() => setStreaming((value) => !value)}>{streaming ? "标记流结束" : "重新标记为流式"}</Button>} />
          </div>
        </section>
        <div className="docs-ai-side">
          <section><div className="docs-section-label"><h2>Approval stays visible</h2><span>not a toast</span></div>{decision === "waiting" ? <ApprovalRequest title="允许生成本地报告？" onApprove={() => setDecision("approved")} onReject={() => setDecision("rejected")}>目标路径：<code>outputs/reading-summary.md</code>。授权只对本次动作生效。</ApprovalRequest> : <Alert tone={decision === "approved" ? "success" : "info"} title={decision === "approved" ? "已允许本次动作" : "已拒绝本次动作"}>后续状态仍由运行时确认，组件不自行推断完成。</Alert>}</section>
          <section><div className="docs-section-label"><h2>Execution timeline</h2><span>event-backed</span></div><ExecutionTimeline steps={[{ id: "1", label: <span>读取任务上下文</span>, state: "success", time: "09:41:02" }, { id: "2", label: <span>整理引用关系</span>, state: "running", detail: "只展示运行时提供的公开摘要", time: "09:41:03" }, { id: "3", label: <span>生成摘要文件</span>, state: "pending" }]} /></section>
          <section><div className="docs-section-label"><h2>Plan & context</h2><span>known facts only</span></div><TaskPlan items={[{ id: "1", label: "读取已授权资源", state: "complete" }, { id: "2", label: "整理诊断结论", state: "running" }, { id: "3", label: "交付 Markdown 成果", state: "pending" }]} /><div className="docs-meter-row"><ContextUsage value={14800} limit={64000} /><TaskProgress label="任务进度" value={38} detail="来自运行时的已完成步骤" /></div></section>
        </div>
      </div>
      <ActionCard title="设计约束" description="这些约束被写入 Skill、组件类型和自动审计，而不是只停留在说明文档中。"><div className="docs-principle-inline"><Badge tone="danger">禁止前端定时器伪造执行</Badge><Badge tone="danger">禁止隐藏推理</Badge><Badge tone="danger">禁止自动批准默认值</Badge><Badge tone="success">只展示真实事件</Badge><Badge tone="success">授权可撤销并可恢复</Badge></div></ActionCard>
    </div>
  );
}

function GenerativePage() {
  const [lastAction, setLastAction] = useState("尚未触发动作");
  const registry = useMemo(() => new ActionRegistry().register("request.confirm", () => setLastAction("已调用业务注册的 request.confirm；真实审批由宿主完成")).register("request.reject", () => setLastAction("已调用业务注册的 request.reject")), []);
  const document: UiDocument = {
    version: PROTOCOL_VERSION,
    state: { request: { id: "NF-1042", title: "年度预算复核" } },
    root: {
      id: "root", type: "Stack", children: [
        { id: "heading", type: "Heading", props: { text: { $bind: "request.title" }, level: 2 } },
        { id: "status", type: "Badge", props: { label: "等待确认", tone: "warning" } },
        { id: "tool", type: "ToolCall", props: { name: "requests.prepare_resolution", state: "waiting", summary: "准备结单动作，尚未执行" } },
        { id: "approval", type: "ApprovalRequest", props: { title: "确认完成请求 REQ-1042？", detail: "确认后将关闭请求并写入业务日志。", approveAction: { action: "request.confirm" }, rejectAction: { action: "request.reject" } } },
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
          <Timeline items={[{ id: "l0", title: <strong>L0 · 触发与边界</strong>, detail: "识别宿主主题，确认语义映射与不可协商规则。", tone: "active" }, { id: "l1", title: <strong>L1 · 任务与目录</strong>, detail: "调用 axiom-ui components 或读取 catalog.json 的相关条目。" }, { id: "l2", title: <strong>L2 · 单组件契约</strong>, detail: "按需读取具体 props、状态、a11y 与示例。" }, { id: "l3", title: <strong>L3 · 变更与验证</strong>, detail: "完成修改后运行 audit，核对基线并保留真实位置。" }]} />
        </section>
        <section><div className="docs-section-label"><h2>Install for an agent</h2><span>checksummed</span></div><CodeBlock language="bash" copyable>{`axiom-ui sync --to ../your-app\naxiom-ui doctor\naxiom-ui audit src --baseline .axiom/audit-baseline.json`}</CodeBlock><Button variant="secondary" icon="copy" onClick={() => copy("axiom-ui sync --to ../your-app", "CLI 命令")}>复制同步命令</Button></section>
      </div>
      <section className="docs-audit-section">
        <div className="docs-section-label"><h2>Audit rules</h2><span>error · warning · suggestion</span></div>
        <div className="docs-audit-list">{auditRules.map((rule) => <div key={rule.id}><Badge tone={rule.level === "error" ? "danger" : rule.level === "warning" ? "warning" : "info"}>{rule.level}</Badge><code>{rule.id}</code><p>{rule.summary}</p></div>)}</div>
      </section>
    </div>
  );
}

function downloadText(name: string, content: string, type: string) {
  const url = URL.createObjectURL(new Blob([content], { type }));
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = name;
  anchor.click();
  URL.revokeObjectURL(url);
}

function PlaygroundPage({
  theme,
  setTheme,
  scheme,
  setScheme,
  density,
  setDensity,
}: {
  theme: ThemeName;
  setTheme: (value: ThemeName) => void;
  scheme: Scheme;
  setScheme: (value: Scheme) => void;
  density: Density;
  setDensity: (value: Density) => void;
}) {
  const brandDefaults: Record<ThemeName, string> = { default: "#3E63DD", monochrome: "#171717", sand: "#9a5c21", slate: "#3f6294" };
  const [brand, setBrand] = useState(brandDefaults[theme]);
  const [radius, setRadius] = useState(8);
  const [motion, setMotion] = useState<"normal" | "reduced">("normal");
  const config = useMemo(
    () => ({
      name: "playground",
      extends: theme,
      density,
      motion,
      variables: {
        "chart-1": brand,
        "chart-2": brand,
        "radius-sm": `${Math.max(0, radius - 2)}px`,
        "radius-md": `${radius}px`,
        "radius-lg": `${radius + 4}px`,
        "radius-xl": `${radius + 8}px`,
      },
      light: { "brand-solid": brand, "brand-hover": brand, "brand-active": brand, "brand-text": brand, "on-brand": "#ffffff" },
      dark: { "brand-solid": brand, "brand-hover": brand, "brand-active": brand, "brand-text": brand, "on-brand": "#ffffff", "focus": brand },
    }),
    [theme, density, motion, radius, brand],
  );
  const result = useMemo(() => {
    const checked = validateTheme(config);
    if (!checked.valid) return { css: "", message: checked.errors.join("；"), theme: undefined };
    return { css: createTheme(config).css, message: "", theme: config };
  }, [config]);
  return (
    <div className="docs-page">
      <PageHeading eyebrow="System / Theme playground" title="Shape a theme in the browser." lead="选择一个通用预设，再调整品牌色、圆角、密度、明暗和动效。配置由公开的 createTheme 实时编译；导出的 CSS 只包含显式主题边界。" />
      <div className="docs-playground">
        <aside className="docs-playground__controls" aria-label="主题参数">
          <div className="docs-playground__group">
            <label htmlFor="pg-preset">基础预设</label>
            <Select id="pg-preset" value={theme} onChange={(event) => { const next = event.target.value as ThemeName; setTheme(next); setBrand(brandDefaults[next]); }}>
              {themeMeta.map((item) => <option key={item.id} value={item.id}>{item.label}</option>)}
            </Select>
          </div>
          <div className="docs-playground__group">
            <label htmlFor="pg-brand">品牌色</label>
            <div className="docs-color-control"><input id="pg-brand" type="color" value={brand} onChange={(event) => setBrand(event.target.value)} /><code>{brand}</code><Button size="xs" variant="ghost" onClick={() => setBrand(brandDefaults[theme])}>重置</Button></div>
          </div>
          <div className="docs-playground__group">
            <label htmlFor="pg-radius">圆角 <code>{radius}px</code></label>
            <input id="pg-radius" className="ax-slider" type="range" min="0" max="24" step="1" value={radius} onChange={(event) => setRadius(Number(event.target.value))} />
          </div>
          <div className="docs-playground__group">
            <span>明暗模式</span>
            <SegmentedControl label="明暗模式" value={scheme} onChange={setScheme} options={[{ value: "light", label: "浅色" }, { value: "dark", label: "深色" }]} />
          </div>
          <div className="docs-playground__group">
            <span>信息密度</span>
            <SegmentedControl label="信息密度" value={density} onChange={setDensity} options={[{ value: "compact", label: "紧凑" }, { value: "comfortable", label: "舒适" }, { value: "spacious", label: "宽松" }]} />
          </div>
          <div className="docs-playground__group">
            <span>动效</span>
            <SegmentedControl label="动效" value={motion} onChange={setMotion} options={[{ value: "normal", label: "标准" }, { value: "reduced", label: "减弱" }]} />
          </div>
          <div className="docs-playground__actions">
            <Button variant="primary" icon="download" disabled={!result.css} onClick={() => downloadText("axiom-theme.css", result.css, "text/css")}>导出 CSS</Button>
            <Button icon="file" disabled={!result.theme} onClick={() => downloadText("axiom-theme.json", JSON.stringify(config, null, 2), "application/json")}>导出 JSON</Button>
          </div>
          {result.message ? <Alert tone="danger" title="无法生成主题">{result.message}</Alert> : <p className="ax-text-muted">品牌色只示范参数传递方式。投入产品前请用对比度检查核验实际前景与背景。</p>}
        </aside>
        <section className="docs-playground__preview" aria-label="实时预览">
          {result.css ? <style>{result.css}</style> : null}
          <div className="docs-playground__canvas ax-root" data-axiom-theme="playground" data-axiom-color-scheme={scheme}>
            <div className="docs-playground__bar"><AxisMark size={22} /><strong>Northstar Studio</strong><Badge tone="brand">实时预览</Badge></div>
            <div className="docs-playground__sample">
              <div><span className="docs-eyebrow">Workspace</span><h2>让方案在真实组件里成形。</h2><p>参数会同时作用于按钮、输入、标签、提示与进度。</p></div>
              <div className="docs-actions"><Button variant="primary" icon="plus">新建项目</Button><Button>导入</Button><IconButton icon="settings" label="打开设置" /></div>
            </div>
            <div className="docs-playground__grid">
              <Field label="项目名称" hint="会显示在工作区顶部"><Input defaultValue="季度研究计划" /></Field>
              <Field label="默认视图"><Select defaultValue="board"><option value="board">看板</option><option value="list">列表</option><option value="timeline">时间线</option></Select></Field>
            </div>
            <Alert tone="success" title="主题已绑定当前作用域">切换上方参数，这个区域会即时更新，页面其余部分保持自己的主题。</Alert>
            <div className="docs-playground__chart"><LineChart title="每周处理量" description="图表色随主题参数更新" data={[{ label: "一", value: 18 }, { label: "二", value: 26 }, { label: "三", value: 22 }, { label: "四", value: 34 }, { label: "五", value: 30 }]} aria-label="主题预览折线图" height={190} /></div>
            <div className="docs-playground__status"><Badge tone="brand">进行中</Badge><Badge tone="success">已完成</Badge><Badge tone="warning">待确认</Badge><Progress value={68} label="预览进度" /></div>
          </div>
        </section>
      </div>
    </div>
  );
}

const patternCatalog = [
  { id: "search", label: "搜索筛选", summary: "用查询与状态缩小集合，并保留清晰的空结果。" },
  { id: "approval", label: "确认审批", summary: "明确动作、对象和后果，等待用户显式选择。" },
  { id: "setup", label: "分步设置", summary: "把复杂配置拆成可返回的步骤，并给出完成状态。" },
  { id: "files", label: "文件选择", summary: "说明文件去向、大小与当前选择。" },
  { id: "commands", label: "命令与快捷键", summary: "用注册表、作用域与可见提示连接可发现的键盘操作。" },
  { id: "notifications", label: "通知分拣", summary: "按持久状态处理未读、筛选和批量操作。" },
  { id: "review", label: "成果审阅", summary: "先展示差异与版本，再记录明确决定并返回回执。" },
  { id: "workspace", label: "工作区布局", summary: "在可调整面板与可重排标签之间保持清晰边界。" },
] as const;
type PatternId = (typeof patternCatalog)[number]["id"];
const patternViews: Record<PatternId, { file: string; source: string; component: ReactNode }> = {
  search: { file: "SearchFilterPattern.tsx", source: searchSource, component: <SearchFilterPattern /> },
  approval: { file: "ApprovalPattern.tsx", source: approvalSource, component: <ApprovalPattern /> },
  setup: { file: "SetupPattern.tsx", source: setupSource, component: <SetupPattern /> },
  files: { file: "FileSelectionPattern.tsx", source: fileSelectionSource, component: <FileSelectionPattern /> },
  commands: { file: "CommandShortcutPattern.tsx", source: commandShortcutSource, component: <CommandShortcutPattern /> },
  notifications: { file: "NotificationTriagePattern.tsx", source: notificationTriageSource, component: <NotificationTriagePattern /> },
  review: { file: "ReviewDecisionPattern.tsx", source: reviewDecisionSource, component: <ReviewDecisionPattern /> },
  workspace: { file: "WorkspaceLayoutPattern.tsx", source: workspaceLayoutSource, component: <WorkspaceLayoutPattern /> },
};

function ExampleSource({ file, source, css }: { file: string; source: string; css: string }) {
  const [tab, setTab] = useState<"source" | "css">("source");
  return (
    <section className="docs-code-section docs-example-source">
      <div className="docs-section-label"><h2>Copy-ready source</h2><span>{file} · {tab === "source" ? "TSX" : "CSS"}</span></div>
      <div className="docs-example-source__body">
        <SegmentedControl label="查看示例文件" value={tab} onChange={setTab} options={[{ value: "source", label: "组件 TSX" }, { value: "css", label: "配套样式 CSS" }]} />
        <CodeBlock language={tab === "source" ? "tsx" : "css"} copyable>{tab === "source" ? source : css}</CodeBlock>
      </div>
    </section>
  );
}

function PatternsPage() {
  const [pattern, setPattern] = useState<PatternId>("search");
  return (
    <div className="docs-page">
      <PageHeading eyebrow="Patterns" title="Patterns connect components to decisions." lead="这些模式把基础组件组织成真实操作流程。每个示例都保留加载、空态、错误或确认等必要状态，独立源码与配套样式可直接复制。" />
      <Tabs label="交互模式" value={pattern} onChange={(next) => setPattern(next as PatternId)} items={patternCatalog.map((item) => {
        const view = patternViews[item.id];
        return {
          id: item.id,
          label: item.label,
          content: (
            <div className="docs-pattern">
              <div className="docs-pattern__intro"><div><h2>{item.label}</h2><p>{item.summary}</p></div><Badge tone="neutral">可交互</Badge></div>
              {view.component}
              <ExampleSource file={view.file} source={view.source} css={patternsCss} />
            </div>
          ),
        };
      })} />
    </div>
  );
}

const templateCatalog = [
  { id: "login", label: "登录页", note: "品牌区域与明确的一步登录" },
  { id: "workspace", label: "工作台", note: "导航、任务概览与最近动态" },
  { id: "dashboard", label: "Dashboard", note: "可比较的数据与状态摘要" },
  { id: "settings", label: "设置中心", note: "分组导航、表单与保存反馈" },
  { id: "library", label: "文件管理", note: "选择、上传线索与成果预览" },
  { id: "agent", label: "Agent 工作空间", note: "对话、工具事件与授权" },
  { id: "admin", label: "响应式管理后台", note: "数据表格与移动端退让" },
  { id: "mobile", label: "移动端应用", note: "窄屏任务列表与底部操作" },
  { id: "collection", label: "Collection", note: "筛选、空态与紧凑记录" },
  { id: "master-detail", label: "Master-Detail", note: "集合选择与详情同步" },
  { id: "detail", label: "Detail", note: "事实、动作与活动历史分层" },
  { id: "activity", label: "Activity", note: "可筛选且真实的事件时间线" },
  { id: "editor", label: "Editor", note: "受控编辑与保存反馈" },
  { id: "analytics", label: "Analytics", note: "指标、趋势与分类比较" },
  { id: "knowledge-workspace", label: "Knowledge Workspace", note: "主题、记忆列表与检查器" },
  { id: "review-workspace", label: "Review Workspace", note: "版本、差异、审阅与回执" },
  { id: "notification-inbox", label: "Notification Inbox", note: "持久通知、筛选与批量处理" },
] as const;
type TemplateId = (typeof templateCatalog)[number]["id"];
const templateViews: Record<TemplateId, { file: string; source: string; component: ReactNode }> = {
  login: { file: "LoginTemplate.tsx", source: loginSource, component: <LoginTemplate /> },
  workspace: { file: "WorkspaceTemplate.tsx", source: workspaceSource, component: <WorkspaceTemplate /> },
  dashboard: { file: "DashboardTemplate.tsx", source: dashboardSource, component: <DashboardTemplate /> },
  settings: { file: "SettingsTemplate.tsx", source: settingsSource, component: <SettingsTemplate /> },
  library: { file: "LibraryTemplate.tsx", source: librarySource, component: <LibraryTemplate /> },
  agent: { file: "AgentTemplate.tsx", source: agentSource, component: <AgentTemplate /> },
  admin: { file: "AdminTemplate.tsx", source: adminSource, component: <AdminTemplate /> },
  mobile: { file: "MobileTemplate.tsx", source: mobileSource, component: <MobileTemplate /> },
  collection: { file: "CollectionTemplate.tsx", source: collectionSource, component: <CollectionTemplate /> },
  "master-detail": { file: "MasterDetailTemplate.tsx", source: masterDetailSource, component: <MasterDetailTemplate /> },
  detail: { file: "DetailTemplate.tsx", source: detailSource, component: <DetailTemplate /> },
  activity: { file: "ActivityTemplate.tsx", source: activitySource, component: <ActivityTemplate /> },
  editor: { file: "EditorTemplate.tsx", source: editorSource, component: <EditorTemplate /> },
  analytics: { file: "AnalyticsTemplate.tsx", source: analyticsSource, component: <AnalyticsTemplate /> },
  "knowledge-workspace": { file: "KnowledgeWorkspaceTemplate.tsx", source: knowledgeWorkspaceSource, component: <KnowledgeWorkspaceTemplate /> },
  "review-workspace": { file: "ReviewWorkspaceTemplate.tsx", source: reviewWorkspaceSource, component: <ReviewWorkspaceTemplate /> },
  "notification-inbox": { file: "NotificationInboxTemplate.tsx", source: notificationInboxSource, component: <NotificationInboxTemplate /> },
};

function TemplatesPage() {
  const [selected, setSelected] = useState<TemplateId>("workspace");
  const view = templateViews[selected];
  return (
    <div className="docs-page">
      <PageHeading eyebrow="Templates" title="Pages assembled from a shared vocabulary." lead="十七个通用页面模板展示如何组合组件、间距、内容密度和状态。所有名称与数据均为虚构示例，独立源码与配套样式可直接作为新项目的起点。" />
      <div className="docs-template-gallery">
        <div className="docs-template-list" role="tablist" aria-label="页面模板">
          {templateCatalog.map((item) => <button key={item.id} type="button" role="tab" aria-selected={selected === item.id} className={selected === item.id ? "is-active" : ""} onClick={() => setSelected(item.id)}><strong>{item.label}</strong><span>{item.note}</span></button>)}
        </div>
        <section className="docs-template-stage" aria-label="模板实时预览">
          <div className="docs-template-stage__bar"><span>Live template preview</span><Badge tone="neutral">{templateCatalog.find((item) => item.id === selected)?.label}</Badge></div>
          <div className="docs-template-stage__body">{view.component}</div>
        </section>
      </div>
      <ExampleSource file={view.file} source={view.source} css={templatesCss} />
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
    if (route === "foundations/colors") return <ColorsPage copy={copy} theme={theme} scheme={scheme} />;
    if (route === "foundations/icons") return <IconsPage copy={copy} />;
    if (route === "foundations/typography") return <TypographyPage />;
    if (route === "foundations/geometry") return <GeometryPage />;
    if (route === "foundations/motion") return <MotionPage notify={notify} />;
    if (route === "foundations/accessibility") return <AccessibilityPage />;
    if (route === "components" || route.startsWith("components/")) return <ComponentsPage selected={route.startsWith("components/") ? route.slice("components/".length) : undefined} navigate={navigate} />;
    if (route === "ai") return <AiPage notify={notify} />;
    if (route === "generative") return <GenerativePage />;
    if (route === "agents") return <AgentsPage copy={copy} />;
    if (route === "themes") return <PlaygroundPage theme={theme} setTheme={setTheme} scheme={scheme} setScheme={setScheme} density={density} setDensity={setDensity} />;
    if (route === "patterns") return <PatternsPage />;
    if (route === "templates") return <TemplatesPage />;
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
          <label className="docs-control-select"><span className="ax-sr-only">切换预设主题</span><Select value={theme} onChange={(event) => setTheme(event.target.value as ThemeName)} aria-label="切换预设主题">{themeMeta.map((item) => <option key={item.id} value={item.id}>{item.label}</option>)}</Select></label>
          <IconButton icon={scheme === "light" ? "moon" : "sun"} label={scheme === "light" ? "切换深色模式" : "切换浅色模式"} variant="ghost" onClick={() => setScheme(scheme === "light" ? "dark" : "light")} />
        </div>
      </header>

      <aside className={`docs-nav${navOpen ? " is-open" : ""}`} aria-label="文档导航">
        <div className="docs-nav__mobile-head"><span>导航</span><IconButton icon="x" label="关闭导航" variant="ghost" onClick={() => setNavOpen(false)} /></div>
        {["", "Foundations", "Components", "Intelligence", "Patterns & templates", "System"].map((group) => (
          <nav key={group || "root"} className="docs-nav__group" aria-label={group || "概览"}>
            {group ? <span className="docs-nav__label">{group}</span> : null}
            {navItems.filter((item) => (item.group ?? "") === group).map((item) => <button key={item.id} type="button" className={`docs-nav__item${route === item.id || (item.id === "components" && route.startsWith("components/")) ? " is-active" : ""}`} aria-current={route === item.id ? "page" : undefined} onClick={() => navigate(item.id)}>{item.label}<span>{navCount(item.id)}</span></button>)}
          </nav>
        ))}
        <div className="docs-nav__footer"><span>Local reference</span><code>v0.2.0 · schema 1.0</code></div>
      </aside>
      {navOpen ? <button type="button" className="docs-nav-backdrop" aria-label="关闭导航" onClick={() => setNavOpen(false)} /> : null}

      <main id="docs-main" className="docs-main" tabIndex={-1}>
        <div className="docs-crumb"><span>Axiom UI</span><Icon name="chevron-right" size={13} /><span>{currentLabel}</span></div>
        {content}
      </main>
      <footer className="docs-footer"><AxisMark size={20} /><span>Design from First Principles · 从第一性原理出发，构建设计秩序。</span><span>{componentCatalog.length} components · 4 presets · React + Vue</span></footer>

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
  if (id === "themes") return "4";
  if (id === "agents") return "9 rules";
  return "";
}
