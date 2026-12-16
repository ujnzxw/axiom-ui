/**
 * @file AdvancedPreview.tsx
 * @author zhaoxiaowei
 * @date 2026/12/16
 * @responsibility Render live gallery specimens for optional capability modules and advanced shared components.
 */
import { useMemo, useState } from "react";
import {
  AreaChart,
  BarChart,
  ChartContainer,
  ChartLegend,
  ChartTooltip,
  DonutChart,
  Gauge,
  Heatmap,
  HorizontalBarChart,
  LineChart,
  MiniTrend,
  PieChart,
  RadarChart,
  ScatterChart,
  Sparkline,
} from "@ujnzxw/axiom-charts/react";
import {
  DocumentViewer,
  InlineCode,
  Markdown,
  MarkdownViewer,
  Math as MathText,
  RichContent,
  StreamingMarkdown,
  SyntaxHighlight,
  Table as MarkdownTable,
} from "@ujnzxw/axiom-markdown/react";
import {
  ArtifactReview,
  CommandGroup,
  CommandRegistry,
  ContextResource,
  DeliveryReceipt,
  DiffViewer,
  DockLayout,
  DraggableTabs,
  EventDetail,
  ExecutionTrace,
  KeyboardHints,
  KnowledgeBrowser,
  KnowledgeSpace,
  MemoryCard,
  MemoryEditor,
  MemoryInspector,
  MemoryList,
  NotificationActions,
  NotificationBadge,
  NotificationCenter,
  NotificationFilter,
  NotificationGroup,
  NotificationItem,
  NotificationList,
  PanelGroup,
  PanelHeader,
  PanelToolbar,
  ResourcePicker,
  ResizablePanel,
  ReviewPanel,
  ShortcutConflict,
  ShortcutRecorder,
  SourceInspector,
  SplitView,
  StructuredDataViewer,
  TopicCollection,
  TraceEvent,
  TraceFilter,
  TraceInspector,
  Workspace,
} from "@ujnzxw/axiom-workbench/react";
import { createCommandRegistry } from "@ujnzxw/axiom-workbench";
import type { MemoryRecord, ShortcutSpec, TraceFilterState } from "@ujnzxw/axiom-workbench";
import { Badge, Button, Cascader, CheckboxGroup, ClearableSelect, DataGrid, DatePicker, DateTimePicker, FileDropzone, Icon, MultiSelect, NumberInput, NumberStepper, RadioGroup, SearchableSelect, SwitchGroup, TimePicker, Upload, UploadProgress, UploadQueue, type UploadStatus } from "@ujnzxw/axiom-react";

const trend = [
  { label: "周一", value: 28 }, { label: "周二", value: 36 }, { label: "周三", value: 31 },
  { label: "周四", value: 48 }, { label: "周五", value: 43 }, { label: "周六", value: 57 },
];
const composition = [{ label: "检索", value: 42 }, { label: "整理", value: 31 }, { label: "复核", value: 27 }];
const memories = [
  { id: "m1", title: "来源先行", summary: "结论保留可追溯的资料位置。", content: "引用必须来自已读取的资料，并保留来源标题。", tags: ["来源", "研究"], updatedAt: "今天", scope: "个人空间" },
  { id: "m2", title: "采用简洁中文", summary: "优先使用具体动词和熟悉词汇。", content: "解释复杂概念时避免不必要的术语。", tags: ["写作"], updatedAt: "昨天", scope: "个人空间" },
];
const events = [
  { id: "e1", name: "读取研究资料", kind: "tool", status: "success" as const, timestamp: "10:04", summary: "返回 3 条已授权记录", detail: { count: 3, range: "公开资料" } },
  { id: "e2", name: "整理结论", kind: "workflow", status: "running" as const, timestamp: "10:05", summary: "仅展示运行时提供的公开摘要" },
];
const resources = [
  { id: "r1", title: "研究计划", kind: "document", meta: "Markdown · 12 KB" },
  { id: "r2", title: "访谈摘录", kind: "note", meta: "6 条记录" },
];
const gridRows = [
  { id: "R-104", title: "年度研究计划", owner: "林澄", state: "进行中", priority: 2 },
  { id: "R-118", title: "访谈资料归档", owner: "周宁", state: "已完成", priority: 1 },
  { id: "R-126", title: "来源版本核对", owner: "沈言", state: "待确认", priority: 3 },
  { id: "R-131", title: "术语表整理", owner: "林澄", state: "进行中", priority: 4 },
];
const gridColumns = [
  { key: "id", header: "编号", sortable: true, width: 108 },
  { key: "title", header: "名称", sortable: true, filterable: true, minWidth: 180 },
  { key: "owner", header: "负责人", sortable: true, filterable: true, width: 110 },
  { key: "state", header: "状态", sortable: true, filterable: true, width: 110 },
];

/** A live specimen is chosen by registry name so every advanced contract has a real interactive example. */
export function AdvancedPreview({ name }: { name: string }) {
  const [memory, setMemory] = useState<MemoryRecord>(memories[0]!);
  const [draft, setDraft] = useState(memories[0]?.content ?? "");
  const [selectedMemory, setSelectedMemory] = useState("m1");
  const [resourcesSelected, setResourcesSelected] = useState<string[]>(["r1"]);
  const [notificationFilter, setNotificationFilter] = useState<"all" | "unread" | string>("all");
  const [notifications, setNotifications] = useState([
    { id: "n1", title: "研究摘要已完成", description: "版本 2 可进入审阅。", time: "2026-12-16T10:05:00+08:00", category: "task", read: false },
    { id: "n2", title: "等待导出授权", description: "需要确认目标范围。", time: "2026-12-16T09:40:00+08:00", category: "approval", read: true },
  ]);
  const [notificationSelection, setNotificationSelection] = useState<string[]>([]);
  const [shortcut, setShortcut] = useState<ShortcutSpec>({ key: "k", mod: true });
  const [activeTab, setActiveTab] = useState("outline");
  const [traceFilter, setTraceFilter] = useState<TraceFilterState>({});
  const [selectedEvent, setSelectedEvent] = useState("e1");
  const [uploaded, setUploaded] = useState<Array<{ id: string; name: string; size: number; progress: number; status: UploadStatus }>>([
    { id: "u1", name: "research-notes.md", size: 18432, progress: 64, status: "uploading" as const },
    { id: "u2", name: "source-index.csv", size: 9216, progress: 100, status: "success" as const },
  ]);
  const [number, setNumber] = useState<number | null>(12);
  const [multi, setMulti] = useState(["source"]);
  const [checked, setChecked] = useState(["summary"]);
  const [radio, setRadio] = useState("week");
  const [switches, setSwitches] = useState(["notify"]);
  const [cascade, setCascade] = useState(["research", "notes"]);
  const [reviewDecision, setReviewDecision] = useState<"pending" | "approved" | "rejected">("pending");
  const registry = useMemo(() => createCommandRegistry([
    { id: "new", title: "新建资料", group: "资料", shortcut: { key: "n", mod: true }, run: () => undefined },
    { id: "find", title: "查找来源", group: "浏览", keywords: ["search"], run: () => undefined },
    { id: "archive", title: "归档选中项", group: "危险操作", disabled: true, run: () => undefined },
  ]), []);

  if (name === "ChartContainer") return <ChartContainer title="每周处理量" description="虚构研究样本" height={240}><LineChart data={trend} aria-label="每周处理量" /></ChartContainer>;
  if (name === "ChartLegend") return <ChartLegend items={[{ label: "处理量", color: "var(--ax-chart-1)" }, { label: "复核量", color: "var(--ax-chart-2)" }]} />;
  if (name === "ChartTooltip") return <ChartTooltip label="周四" value="48 项" detail="较上周增加 8 项"><Button size="sm">聚焦查看数据提示</Button></ChartTooltip>;
  if (name === "LineChart") return <LineChart title="每周处理量" data={trend} aria-label="每周处理量折线图" smooth={0.28} showPoints />;
  if (name === "AreaChart") return <AreaChart title="累计处理量" data={trend} aria-label="累计处理量面积图" />;
  if (name === "BarChart") return <BarChart title="来源构成" data={composition} aria-label="来源构成柱状图" />;
  if (name === "HorizontalBarChart") return <HorizontalBarChart title="分类比较" data={composition} aria-label="分类比较横向柱状图" />;
  if (name === "Sparkline") return <Sparkline values={trend.map((item) => item.value)} ariaLabel="处理量上升趋势" />;
  if (name === "PieChart") return <PieChart data={composition} title="来源构成" ariaLabel="来源构成饼图" />;
  if (name === "DonutChart") return <DonutChart data={composition} title="研究进度" centerLabel="68%" ariaLabel="研究进度环形图" />;
  if (name === "ScatterChart") return <ScatterChart data={[{ x: 2, y: 12, label: "甲" }, { x: 4, y: 20, label: "乙" }, { x: 5.5, y: 27, label: "丙" }, { x: 7, y: 31, label: "丁" }]} title="样本分布" xLabel="时长" yLabel="完成量" ariaLabel="样本分布散点图" />;
  if (name === "RadarChart") return <RadarChart axes={["准确性", "覆盖度", "时效", "可读性", "来源"]} series={[{ name: "当前版本", values: [4, 3, 4, 5, 4] }, { name: "上一版本", values: [3, 4, 2, 4, 3] }]} title="质量比较" ariaLabel="质量比较雷达图" />;
  if (name === "Heatmap") return <Heatmap data={{ rows: ["上午", "下午", "晚间"], columns: ["周一", "周二", "周三", "周四"], cells: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map((value) => ({ row: value % 3, column: Math.floor(value / 3), value })) }} title="处理密度" ariaLabel="处理密度热力图" />;
  if (name === "Gauge") return <Gauge value={68} label="任务完成度" unit="%" title="当前进度" ariaLabel="任务完成度仪表" />;
  if (name === "MiniTrend") return <MiniTrend data={trend} delta="+12.4%" ariaLabel="处理量迷你趋势" />;

  if (name === "Markdown") return <Markdown source={"## 研究摘要\n\n正文保留**强调**与 [来源](https://example.com)，原始 HTML 只作为文本显示。"} />;
  if (name === "MarkdownViewer") return <MarkdownViewer title="研究摘要" showToc source={"## 背景\n\n记录公开资料的范围。\n\n## 结论\n\n仅写出已有证据支持的判断。"} />;
  if (name === "StreamingMarkdown") return <StreamingMarkdown busy source={"## 正在整理\n\n- 来源核对完成\n- 结论尚未闭合"} />;
  if (name === "SyntaxHighlight") return <SyntaxHighlight code={'const ready = state === "complete";'} language="ts" copyable />;
  if (name === "InlineCode") return <p>发布前运行 <InlineCode>pnpm build</InlineCode>，并检查生成结果。</p>;
  if (name === "Math") return <MathText block value="F = m · a" label="牛顿第二定律，力等于质量乘以加速度" />;
  if (name === "Table") return <MarkdownTable caption="样本对照" headers={["方案", "成本", "维护"]} rows={[["原生控件", "低", "低"], ["完整数据网格", "中", "中"]]} />;
  if (name === "RichContent") return <RichContent><p>结构化内容只接收调用方提供的受信任节点。</p><blockquote>阅读层级由组件统一维护。</blockquote></RichContent>;
  if (name === "DocumentViewer") return <DocumentViewer title="研究记录" meta="12 KB · 刚刚更新" showToc source={"## 范围\n\n记录已授权资料。\n\n## 下一步\n\n核对来源版本。"} />;

  if (name === "SplitView") return <SplitView label="研究工作区" firstSize={42}><div className="docs-specimen-pane"><strong>资料列表</strong><span>三份资料</span></div><div className="docs-specimen-pane"><strong>内容预览</strong><span>选中资料摘要</span></div></SplitView>;
  if (name === "ResizablePanel") return <ResizablePanel defaultSize={48} label="可调整面板"><div className="docs-specimen-pane"><strong>可调整面板</strong><span>使用分隔器或方向键改变尺寸</span></div></ResizablePanel>;
  if (name === "PanelGroup") return <PanelGroup label="面板组" panels={[{ id: "p1", title: "资料", size: 45, minSize: 25, maxSize: 65 }, { id: "p2", title: "预览", size: 55 }]} />;
  if (name === "Workspace") return <Workspace title="研究台" panels={[{ id: "p1", title: "目录", size: 35, collapsed: false }, { id: "p2", title: "正文", size: 65 }]} />;
  if (name === "DockLayout") return <DockLayout initial={{ version: 1, orientation: "horizontal", panels: [{ id: "p1", title: "资料", size: 42 }, { id: "p2", title: "阅读器", size: 58, tabs: [{ id: "t1", title: "摘要" }, { id: "t2", title: "来源" }], activeTab: "t1" }] }} />;
  if (name === "TabGroup" || name === "DraggableTabs") return <DraggableTabs label="工作标签" activeId={activeTab} onSelect={setActiveTab} tabs={[{ id: "outline", title: "提纲", content: "当前提纲" }, { id: "notes", title: "笔记", content: "当前笔记" }, { id: "sources", title: "来源", content: "当前来源" }]} />;
  if (name === "PanelHeader") return <PanelHeader title="研究面板" subtitle="最近更新于 10 分钟前" actions={<Badge tone="brand">进行中</Badge>} />;
  if (name === "PanelToolbar") return <PanelToolbar label="面板操作"><Button size="sm">筛选</Button><Button size="sm">排序</Button></PanelToolbar>;

  if (name === "Command" || name === "CommandScope" || name === "CommandRegistry") return <CommandRegistry registry={registry}><div className="docs-demo-stack"><Badge tone="brand">当前作用域 · research</Badge><span className="ax-text-muted">注册表只保存定义并调用调用方提供的命令，不执行权限判断。</span></div></CommandRegistry>;
  if (name === "CommandGroup") return <CommandGroup label="资料命令" commands={registry.list()} />;
  if (name === "Shortcut") return <KeyboardHints label="快捷键" items={[{ keys: { key: "k", mod: true }, label: "打开搜索" }, { keys: { key: "n", mod: true }, label: "新建资料" }]} />;
  if (name === "ShortcutRecorder") return <ShortcutRecorder value={shortcut} onChange={(next) => { if (next) setShortcut(next); }} label="记录快捷键" />;
  if (name === "ShortcutConflict") return <ShortcutConflict label="快捷键冲突" conflicts={[{ shortcut: "Mod+K", commandIds: ["search", "command-palette"], scope: "global" }]} />;
  if (name === "KeyboardHints") return <KeyboardHints label="键盘提示" items={[{ keys: { key: "k", mod: true }, label: "搜索" }, { keys: "Escape", label: "关闭浮层" }]} />;

  if (name === "NotificationCenter") return <NotificationCenter title="通知" items={notifications} filter={notificationFilter} onFilterChange={setNotificationFilter} selectedIds={notificationSelection} onSelect={(id, selected) => setNotificationSelection((current) => selected ? [...new Set([...current, id])] : current.filter((item) => item !== id))} onRead={(id, read) => setNotifications((current) => current.map((item) => item.id === id ? { ...item, read } : item))} onReadAll={() => setNotifications((current) => current.map((item) => ({ ...item, read: true })))} />;
  if (name === "NotificationList") return <NotificationList items={notifications} />;
  if (name === "NotificationItem") return <NotificationItem item={notifications[0]!} />;
  if (name === "NotificationGroup") return <NotificationGroup label="今天" items={notifications} />;
  if (name === "NotificationBadge") return <NotificationBadge count={notifications.filter((item) => !item.read).length} label="未读通知" />;
  if (name === "NotificationFilter") return <NotificationFilter value={notificationFilter} onChange={setNotificationFilter} categories={["task", "approval"]} counts={{ unread: 1, task: 1, approval: 1 }} />;
  if (name === "NotificationActions") return <NotificationActions notificationId="n1" actions={[{ id: "read", label: "标记已读" }, { id: "remove", label: "移除", tone: "danger" }]} />;

  if (name === "MemoryList") return <MemoryList items={memories} selectedId={selectedMemory} onSelect={(id) => { setSelectedMemory(id); const next = memories.find((item) => item.id === id) ?? memories[0]; if (next) { setMemory(next); setDraft(next.content ?? ""); } }} />;
  if (name === "MemoryCard") return <MemoryCard memory={memories[0]!} selected />;
  if (name === "MemoryEditor") return <MemoryEditor value={draft} onChange={setDraft} onSave={() => undefined} onCancel={() => setDraft(memory?.content ?? "")} label="记忆正文" />;
  if (name === "MemoryInspector") return <MemoryInspector memory={memory} />;
  if (name === "KnowledgeBrowser") return <KnowledgeBrowser topics={[{ id: "research", title: "研究约定", count: 1 }, { id: "writing", title: "写作约定", count: 1 }]} activeId="research"><MemoryList items={memories} selectedId={selectedMemory} onSelect={setSelectedMemory} /></KnowledgeBrowser>;
  if (name === "KnowledgeSpace") return <KnowledgeSpace title="知识空间" description="主题、条目和来源共享上下文"><MemoryList items={memories} /></KnowledgeSpace>;
  if (name === "TopicCollection") return <TopicCollection topics={[{ id: "research", title: "研究约定", count: 2 }, { id: "writing", title: "写作约定", count: 1 }]} activeId="research" />;
  if (name === "ContextResource") return <ContextResource title="研究计划" kind="document" meta="Markdown · 12 KB" />;
  if (name === "ResourcePicker") return <ResourcePicker resources={resources} selectedIds={resourcesSelected} onSelectionChange={setResourcesSelected} multiple onConfirm={() => undefined} />;
  if (name === "SourceInspector") return <SourceInspector source={{ title: "公开研究指南", locator: "第 3 节 · 第 42 页", excerpt: "结论需要保留可追溯的来源位置。", meta: "公开资料", trusted: true }} />;

  if (name === "ExecutionTrace") return <ExecutionTrace events={events} title="执行轨迹" />;
  if (name === "TraceInspector") return <TraceInspector events={events} filter={traceFilter} onFilterChange={setTraceFilter} selectedId={selectedEvent} onSelect={setSelectedEvent} title="执行检查器" />;
  if (name === "TraceEvent") return <TraceEvent event={events[0]!} expanded />;
  if (name === "TraceFilter") return <TraceFilter value={traceFilter} onChange={setTraceFilter} statuses={["success", "running"]} kinds={["tool", "workflow"]} />;
  if (name === "EventDetail") return <EventDetail event={events[0]!} allowRaw={false} />;
  if (name === "StructuredDataViewer") return <StructuredDataViewer label="结构化结果" data={{ count: 3, range: "公开资料", verified: true }} />;
  if (name === "DiffViewer") return <DiffViewer before="整理三份公开资料\n输出摘要" after="整理三份公开资料并核对版本\n输出摘要与差异说明" mode="split" />;
  if (name === "ArtifactReview") return <ArtifactReview artifact={{ id: "report", title: "研究摘要.md", kind: "Markdown", version: "v2" }} versions={[{ id: "v1", label: "版本 1" }, { id: "v2", label: "版本 2" }]} preview={<p>版本 2 已补充来源版本核对。</p>} changes={<p>增加一段差异说明。</p>} onApprove={() => setReviewDecision("approved")} onReject={() => setReviewDecision("rejected")} />;
  if (name === "ReviewPanel") return <ReviewPanel title="成果审阅" subtitle="版本 2" status={reviewDecision} actions={<Button size="sm">查看差异</Button>}><p>仅记录调用方明确选择的审阅决定。</p></ReviewPanel>;
  if (name === "DeliveryReceipt") return <DeliveryReceipt title="交付回执" status={reviewDecision} entries={[{ label: "成果", value: "研究摘要.md" }, { label: "版本", value: "v2" }]} />;

  if (name === "NumberInput") return <NumberInput label="样本数量" value={number} onChange={setNumber} min={0} max={100} step={1} hint="允许精确键入" />;
  if (name === "NumberStepper") return <NumberStepper label="并行任务" defaultValue={2} min={1} max={8} />;
  if (name === "DatePicker") return <DatePicker label="开始日期" defaultValue="2026-12-16" clearable />;
  if (name === "TimePicker") return <TimePicker label="提醒时间" defaultValue="09:30" clearable />;
  if (name === "DateTimePicker") return <DateTimePicker label="计划时间" defaultValue="2026-12-16T09:30" clearable />;
  if (name === "SearchableSelect") return <SearchableSelect label="负责人" options={[{ value: "lin", label: "林澄" }, { value: "zhou", label: "周宁" }, { value: "shen", label: "沈言" }]} defaultValue="lin" clearable />;
  if (name === "MultiSelect") return <MultiSelect label="交付内容" options={[{ value: "summary", label: "摘要" }, { value: "source", label: "来源清单" }, { value: "diff", label: "变更说明" }]} value={multi} onChange={setMulti} />;
  if (name === "ClearableSelect") return <ClearableSelect label="处理方式" options={[{ value: "draft", label: "先保存草稿" }, { value: "review", label: "提交审阅" }]} defaultValue="draft" />;
  if (name === "CheckboxGroup") return <CheckboxGroup legend="包含内容" options={[{ value: "summary", label: "摘要" }, { value: "sources", label: "来源" }, { value: "appendix", label: "附录" }]} value={checked} onChange={setChecked} />;
  if (name === "RadioGroup") return <RadioGroup legend="统计周期" options={[{ value: "week", label: "本周" }, { value: "month", label: "本月" }]} value={radio} onChange={setRadio} />;
  if (name === "SwitchGroup") return <SwitchGroup legend="通知规则" options={[{ value: "notify", label: "完成后通知" }, { value: "digest", label: "每日摘要" }]} value={switches} onChange={setSwitches} />;
  if (name === "Cascader") return <Cascader label="研究主题" options={[{ value: "research", label: "研究", children: [{ value: "notes", label: "阅读笔记" }, { value: "insights", label: "洞察" }] }, { value: "writing", label: "写作", children: [{ value: "drafts", label: "草稿" }] }]} value={cascade} onChange={(value) => setCascade(value)} />;
  if (name === "FileDropzone") return <FileDropzone label="选择研究资料" description="点击选择文件，或将文件拖放到这里" onFiles={() => undefined} />;
  if (name === "UploadProgress") return <UploadProgress value={64} label="research-notes.md" status="uploading" />;
  if (name === "UploadQueue") return <UploadQueue items={uploaded} onCancel={(id) => setUploaded((current) => current.map((item) => item.id === id ? { ...item, status: "cancelled" as const } : item))} onRetry={(id) => setUploaded((current) => current.map((item) => item.id === id ? { ...item, status: "uploading" as const } : item))} onRemove={(id) => setUploaded((current) => current.filter((item) => item.id !== id))} />;
  if (name === "Upload") return <Upload label="上传资料" items={uploaded} onFiles={() => undefined} onRemove={(id) => setUploaded((current) => current.filter((item) => item.id !== id))} />;

  if (name === "DataGrid") return <DataGrid label="研究资料" rows={gridRows} rowKey={(row) => row.id} columns={gridColumns} multiSort selectionMode="multiple" defaultSort={[{ key: "priority", direction: "asc" }]} pagination={{ pageSize: 3, pageSizeOptions: [3, 5] }} batchActions={(keys) => <Button size="sm" disabled={!keys.length}>批量处理</Button>} />;
  return <div className="docs-generic-preview"><Icon name="component" size={24} /><strong>{name}</strong><span>此预览使用 Axiom 的语义样式与状态契约。</span><Badge tone="brand">beta</Badge></div>;
}
