/**
 * @file content.ts
 * @author zhaoxiaowei
 * @date 2026/12/15
 * @responsibility Hold documentation navigation, token descriptions and reference examples.
 */
export interface NavItem { id: string; label: string; group?: string; }
export interface TokenEntry { name: string; label: string; description: string; }
export interface TokenGroup { title: string; entries: TokenEntry[]; }

export const navItems: NavItem[] = [
  { id: "overview", label: "Overview" },
  { id: "foundations/colors", label: "Colors", group: "Foundations" },
  { id: "foundations/typography", label: "Typography", group: "Foundations" },
  { id: "foundations/geometry", label: "Space & geometry", group: "Foundations" },
  { id: "foundations/motion", label: "Motion & feedback", group: "Foundations" },
  { id: "foundations/icons", label: "Icons", group: "Foundations" },
  { id: "foundations/accessibility", label: "Accessibility", group: "Foundations" },
  { id: "components", label: "Component catalog", group: "Components" },
  { id: "ai", label: "AI Native", group: "Intelligence" },
  { id: "patterns", label: "Interaction patterns", group: "Patterns & templates" },
  { id: "templates", label: "Page templates", group: "Patterns & templates" },
  { id: "generative", label: "Generative UI", group: "Intelligence" },
  { id: "agents", label: "Agent Skills & Audit", group: "Intelligence" },
  { id: "themes", label: "Themes & density", group: "System" },
];

export const semanticGroups: TokenGroup[] = [
  {
    title: "Surface",
    entries: [
      { name: "canvas", label: "Canvas", description: "主工作区背景，保持安静并承托内容。" },
      { name: "shell", label: "Shell", description: "导航外壳背景，与工作区形成轻微区分。" },
      { name: "surface", label: "Surface", description: "控件和内容面的默认底色。" },
      { name: "surface-raised", label: "Raised", description: "浮层、菜单和需要在视觉上离地的元素。" },
      { name: "surface-muted", label: "Muted", description: "次级区域、表头和加载占位。" },
      { name: "surface-hover", label: "Hover", description: "悬停状态，避免另起高饱和底色。" },
      { name: "surface-selected", label: "Selected", description: "被选中的列表项或分段，与控制状态区分。" },
      { name: "surface-active", label: "Active", description: "按下与激活状态的表面色。" },
      { name: "surface-translucent", label: "Translucent", description: "带透明度的局部表面，保持背景关系可读。" },
      { name: "surface-divider", label: "Divider surface", description: "侧栏与导航分区使用的低对比分隔色。" },
      { name: "surface-recessed", label: "Recessed", description: "嵌入内层容器的退后表面。" },
      { name: "surface-popover", label: "Popover surface", description: "浮层与菜单的默认表面。" },
      { name: "surface-disabled", label: "Disabled surface", description: "不可用控件与区域的弱化表面。" },
      { name: "skeleton-base", label: "Skeleton base", description: "加载占位的基础底色。" },
      { name: "skeleton-highlight", label: "Skeleton highlight", description: "加载占位的流动高光色。" },
    ],
  },
  {
    title: "Text",
    entries: [
      { name: "text", label: "Primary", description: "标题、正文和关键数值的主文本色。" },
      { name: "text-secondary", label: "Secondary", description: "说明和长段落的次级文本色。" },
      { name: "text-muted", label: "Muted", description: "元信息、单位和辅助提示。" },
      { name: "text-subtle", label: "Subtle", description: "更低存在感的辅助文字，原始辅助灰保留在各主题色阶中。" },
      { name: "text-disabled", label: "Disabled", description: "不可用状态，仍需保留辨识度。" },
      { name: "text-inverse", label: "Inverse", description: "深底上的反向文字。" },
      { name: "text-placeholder", label: "Placeholder", description: "输入框空值提示文字。" },
    ],
  },
  {
    title: "Action",
    entries: [
      { name: "brand-solid", label: "Brand solid", description: "关键操作与主要强调，同屏保持克制。" },
      { name: "brand-hover", label: "Brand hover", description: "主要操作悬停状态。" },
      { name: "brand-active", label: "Brand active", description: "主要操作按下后的强调色。" },
      { name: "brand-subtle", label: "Brand subtle", description: "选中行、弱强调和标签底色。" },
      { name: "brand-text", label: "Brand text", description: "浅底上的品牌文字和链接。" },
      { name: "brand-border", label: "Brand border", description: "品牌强调区域的弱边界。" },
      { name: "brand-mark", label: "Brand mark", description: "仅用于品牌标识的暖红强调，不替代交互主色。" },
      { name: "on-brand", label: "On brand", description: "品牌实底上的文字与图标。" },
      { name: "accent-solid", label: "Accent solid", description: "AI 身份与辅助强调的实底色。" },
      { name: "accent-text", label: "Accent text", description: "AI 身份与辅助强调文字。" },
      { name: "accent-subtle", label: "Accent subtle", description: "AI 身份与辅助强调的浅底。" },
      { name: "focus", label: "Focus", description: "键盘焦点外轮廓，不依赖阴影表达。" },
      { name: "focus-ring", label: "Focus ring", description: "焦点外圈的柔和过渡色。" },
    ],
  },
  {
    title: "Status",
    entries: [
      { name: "success", label: "Success", description: "完成、通过、在线。" },
      { name: "success-subtle", label: "Success subtle", description: "成功提示的浅色背景。" },
      { name: "warning", label: "Warning", description: "需要留意、等待审批或接近阈值。" },
      { name: "warning-subtle", label: "Warning subtle", description: "警告提示的浅色背景。" },
      { name: "danger", label: "Danger", description: "错误、阻断和破坏性操作。" },
      { name: "danger-subtle", label: "Danger subtle", description: "危险与错误提示的浅色背景。" },
      { name: "info", label: "Info", description: "中性知识与过程提示。" },
      { name: "info-subtle", label: "Info subtle", description: "信息提示的浅色背景。" },
      { name: "success-solid", label: "Success solid", description: "成功状态的强提醒底色或图标。" },
      { name: "warning-solid", label: "Warning solid", description: "警告状态的强提醒底色或图标。" },
      { name: "danger-solid", label: "Danger solid", description: "错误与破坏性操作的强提醒底色或图标。" },
      { name: "danger-hover", label: "Danger hover", description: "危险动作的悬停反馈。" },
      { name: "info-solid", label: "Info solid", description: "信息状态的强提醒底色或图标。" },
    ],
  },
  {
    title: "Structure",
    entries: [
      { name: "border-subtle", label: "Border subtle", description: "分区边界，优先用线而非卡片阴影。" },
      { name: "border", label: "Border", description: "输入框、次按钮和可交互边界。" },
      { name: "border-strong", label: "Border strong", description: "悬停边界和高对比结构。" },
      { name: "border-hover", label: "Border hover", description: "控件悬停时的边界反馈。" },
      { name: "border-invalid", label: "Border invalid", description: "校验失败时的错误边界。" },
      { name: "overlay", label: "Overlay", description: "模态遮罩，仅在需要隔离背景时使用。" },
      { name: "overlay-muted", label: "Overlay muted", description: "较轻的后景隔离遮罩。" },
      { name: "overlay-soft", label: "Overlay soft", description: "轻量背景隔离，用于无需完全阻断上下文的浮层。" },
      { name: "overlay-close", label: "Overlay close", description: "浮层关闭控件的默认前景色。" },
      { name: "overlay-close-hover", label: "Overlay close hover", description: "浮层关闭控件的悬停前景色。" },
      { name: "overlay-close-hover-bg", label: "Overlay close hover background", description: "浮层关闭控件的悬停底色。" },
      { name: "selection", label: "Selection", description: "文本选区背景。" },
      { name: "tooltip-bg", label: "Tooltip background", description: "深色或反色提示气泡的背景。" },
      { name: "tooltip-text", label: "Tooltip text", description: "提示气泡内的前景文字色。" },
    ],
  },
  {
    title: "Data",
    entries: [
      { name: "chart-contrast", label: "Chart contrast", description: "用于对比参照的高辨识度图表色。" },
      { name: "chart-1", label: "Chart 1", description: "并列分类色一：靛蓝。" },
      { name: "chart-2", label: "Chart 2", description: "并列分类色二：青。" },
      { name: "chart-3", label: "Chart 3", description: "并列分类色三：紫。" },
      { name: "chart-4", label: "Chart 4", description: "并列分类色四：绿。" },
      { name: "chart-5", label: "Chart 5", description: "并列分类色五：琥珀。" },
      { name: "chart-6", label: "Chart 6", description: "并列分类色六：玫红。" },
      { name: "chart-axis", label: "Chart axis", description: "坐标轴刻度与轴线，由各主题定义对比度。" },
      { name: "chart-grid", label: "Chart grid", description: "图表网格线，保持克制并服从主题表面。" },
      { name: "chart-label", label: "Chart label", description: "轴标签与图表标注文字。" },
      { name: "chart-tooltip-bg", label: "Chart tooltip background", description: "图表数据提示的表面色。" },
      { name: "chart-tooltip-text", label: "Chart tooltip text", description: "图表数据提示的前景文字。" },
      { name: "chart-label-bg", label: "Chart label background", description: "直接数据标签的可读背景。" },
      { name: "code-bg", label: "Code background", description: "代码与命令块的背景。" },
      { name: "code-text", label: "Code text", description: "代码与命令块的正文字色。" },
    ],
  },
  {
    title: "Execution trace",
    entries: [
      { name: "trace-request", label: "Request", description: "用户请求或任务入口节点。" },
      { name: "trace-api", label: "API service", description: "外部或内部 API 服务节点。" },
      { name: "trace-workflow", label: "Workflow", description: "编排工作流节点。" },
      { name: "trace-rag", label: "Knowledge retrieval", description: "知识检索与召回节点。" },
      { name: "trace-skill", label: "Skill", description: "业务技能节点。" },
      { name: "trace-mcp", label: "MCP tool", description: "通过 MCP 接入的工具节点。" },
      { name: "trace-ticket", label: "Ticket system", description: "工单或任务系统节点。" },
      { name: "trace-llm", label: "LLM", description: "大语言模型推理节点。" },
      { name: "trace-classifier", label: "Classifier", description: "分类与路由判断节点。" },
      { name: "trace-tool", label: "Tool call", description: "普通工具执行节点。" },
      { name: "trace-answer", label: "Answer", description: "最终回答或交付节点。" },
      { name: "trace-neutral", label: "Neutral stage", description: "无特定执行角色的中性阶段。" },
      { name: "trace-skipped", label: "Skipped", description: "被跳过或未执行的节点。" },
      { name: "trace-unobserved", label: "Unobserved", description: "尚未采集到数据的节点。" },
    ],
  },
];

export const typographyRows = [
  { variant: "display", label: "Display", size: "clamp(2.25rem, 5vw, 4.25rem)", usage: "仅用于品牌首页或关键开场，不进入业务表格。" },
  { variant: "page-title", label: "Page title", size: "1.75rem", usage: "每个页面唯一一级标题。" },
  { variant: "section-title", label: "Section title", size: "1.25rem", usage: "页面内的主要任务分区。" },
  { variant: "body", label: "Body", size: "0.9375rem", usage: "说明、表单内容和中文长文。" },
  { variant: "label", label: "Label", size: "0.875rem", usage: "按钮、字段名和紧凑操作。" },
  { variant: "caption", label: "Caption", size: "0.8125rem", usage: "辅助说明和反馈。" },
  { variant: "metadata", label: "Metadata", size: "0.75rem", usage: "时间、来源和标识，保持克制。" },
] as const;

export const spacingRows = [1, 2, 3, 4, 6, 8, 12].map((step) => ({ step, token: `--ax-space-${step}` }));

export const radiusRows = [
  { name: "xs", usage: "内联代码与小圆点" },
  { name: "sm", usage: "标签、紧凑按钮" },
  { name: "md", usage: "按钮、输入框、列表项" },
  { name: "lg", usage: "卡片、代码块和浮层" },
  { name: "xl", usage: "对话框与大幅内容面" },
  { name: "circle", usage: "头像、状态点与圆形工具" },
];

export const auditRules = [
  { id: "token/no-literal-color", level: "warning", summary: "组件层不得直接写字面颜色，主题差异留在语义 Token。" },
  { id: "token/no-raw-font-size", level: "warning", summary: "字号必须来自排版标尺。" },
  { id: "token/no-raw-spacing", level: "suggestion", summary: "优先使用间距 Token；特殊布局需说明原因。" },
  { id: "token/no-raw-radius", level: "suggestion", summary: "圆角遵循组件几何等级。" },
  { id: "token/no-raw-shadow", level: "warning", summary: "阴影来自层级 Token，不局部发明。" },
  { id: "token/no-raw-z-index", level: "warning", summary: "层级遵守全局语义顺序。" },
  { id: "a11y/icon-button-name", level: "error", summary: "图标按钮必须提供可访问名称。" },
  { id: "security/no-raw-html", level: "error", summary: "禁止把不受信内容交给 HTML 注入入口。" },
  { id: "architecture/no-business-import", level: "error", summary: "Axiom 核心不得依赖宿主业务、绝对路径或私有包。" },
];

export const runtimeStates = [
  ["processing", "正在处理"], ["thinking", "正在思考"], ["retrieving", "正在检索知识库"],
  ["reading-memory", "正在读取记忆"], ["writing-memory", "正在写入记忆"], ["calling-tool", "正在调用工具"],
  ["executing-command", "正在执行命令"], ["reading-file", "正在读取文件"], ["generating-file", "正在生成文件"],
  ["waiting-approval", "等待用户授权"], ["waiting-input", "等待补充信息"], ["complete", "已完成"],
  ["cancelled", "已取消"], ["failed", "执行失败"],
] as const;

export const componentExamples: Record<string, { react: string; vue: string; props: Array<[string, string, string]> }> = {
  Button: {
    react: `<Button variant="primary" icon="plus">新建任务</Button>`,
    vue: `<AxiomButton variant="primary" icon="plus">新建任务</AxiomButton>`,
    props: [["variant", "primary | secondary | ghost | subtle | danger | outline", "secondary"], ["size", "xs | sm | md | lg", "md"], ["loading", "boolean", "false"], ["icon", "AxiomIconName", "—"]],
  },
  Composer: {
    react: `<Composer value={draft} onValueChange={setDraft} onSubmit={send} busy={running} />`,
    vue: `<AxiomComposer v-model="draft" :busy="running" @submit="send" />`,
    props: [["value / modelValue", "string", "—"], ["busy", "boolean", "false"], ["onSubmit / @submit", "(value: string) => void", "—"], ["tools", "ReactNode / slot", "—"]],
  },
  ApprovalRequest: {
    react: `<ApprovalRequest title="允许读取工作区文件？" onApprove={grant} onReject={deny}>仅发送所选的两份文档。</ApprovalRequest>`,
    vue: `<AxiomApprovalRequest title="允许读取工作区文件？" @approve="grant" @reject="deny">仅发送所选的两份文档。</AxiomApprovalRequest>`,
    props: [["title", "ReactNode / string", "—"], ["busy", "boolean", "false"], ["onApprove / @approve", "() => void", "—"], ["onReject / @reject", "() => void", "—"]],
  },
  DataTable: {
    react: `<DataTable rows={rows} columns={columns} rowKey={(row) => row.id} caption="工单" />`,
    vue: `<AxiomDataTable :rows="rows" :columns="columns" row-key="id" caption="工单" />`,
    props: [["rows", "T[]", "—"], ["columns", "DataColumn<T>[]", "—"], ["rowKey / row-key", "(row) => string | string", "—"], ["loading", "boolean", "false"]],
  },
  Popover: {
    react: `<Popover trigger={<Button>筛选说明</Button>}>仅显示进行中的任务。</Popover>`,
    vue: `<AxiomPopover><template #trigger><AxiomButton>筛选说明</AxiomButton></template>仅显示进行中的任务。</AxiomPopover>`,
    props: [["open / v-model:open", "boolean", "非受控"], ["defaultOpen", "boolean", "false"], ["triggerMode", "click | hover", "click"], ["placement", "top | bottom | left | right", "bottom"], ["onOpenChange / @openChange", "(open: boolean) => void", "—"]],
  },
  HoverCard: {
    react: `<HoverCard trigger={<Button>查看版本</Button>} showDelay={220}>Axiom UI 0.2.0</HoverCard>`,
    vue: `<AxiomHoverCard :show-delay="220"><template #trigger><AxiomButton>查看版本</AxiomButton></template>Axiom UI 0.2.0</AxiomHoverCard>`,
    props: [["trigger / #trigger", "ReactNode / slot", "—"], ["showDelay / show-delay", "number", "220"], ["closeDelay / close-delay", "number", "120"], ["open / v-model:open", "boolean", "非受控"]],
  },
  ContextMenu: {
    react: `<ContextMenu items={items}>在此区域右键打开菜单</ContextMenu>`,
    vue: `<AxiomContextMenu :items="items">在此区域右键打开菜单</AxiomContextMenu>`,
    props: [["items", "ContextMenuItem[]", "—"], ["label", "string", "上下文菜单"], ["disabled", "boolean", "false"], ["onOpenChange / @openChange", "(open: boolean) => void", "—"]],
  },
  CommandPalette: {
    react: `<CommandPalette open={open} onClose={() => setOpen(false)} commands={commands} />`,
    vue: `<AxiomCommandPalette :open="open" :commands="commands" @close="open = false" />`,
    props: [["open", "boolean", "—"], ["commands", "CommandItem[]", "—"], ["title", "string", "命令面板"], ["onClose / @close", "() => void", "—"]],
  },
  DateRangePicker: {
    react: `<DateRangePicker defaultValue={{ start: "2026-12-16", end: "2026-12-20" }} onChange={setRange} />`,
    vue: `<AxiomDateRangePicker v-model="range" />`,
    props: [["value / modelValue", "{ start: string; end: string }", "空区间"], ["min / max", "YYYY-MM-DD", "—"], ["disabledDates", "string[]", "[]"], ["onChange / @change", "(range) => void", "—"]],
  },
  TreeSelect: {
    react: `<TreeSelect nodes={nodes} value={selected} onChange={setSelected} />`,
    vue: `<AxiomTreeSelect :nodes="nodes" v-model="selected" />`,
    props: [["nodes", "TreeNode[]", "—"], ["value / modelValue", "string | null", "null"], ["searchable", "boolean", "true"], ["clearable", "boolean", "true"], ["defaultExpanded", "string[]", "全部分支"]],
  },
  VirtualDataGrid: {
    react: `<VirtualDataGrid rows={rows} columns={columns} rowHeight={36} height={320} rowKey={(row) => row.id} />`,
    vue: `<AxiomVirtualDataGrid :rows="rows" :columns="columns" :row-key="(row) => row.id" />`,
    props: [["rows", "readonly T[]", "—"], ["columns", "VirtualColumn<T>[]", "—"], ["rowHeight / height", "number", "38 / 320"], ["rowKey", "(row, index) => string", "—"], ["onSelect / @select", "(key, row, index) => void", "—"]],
  },
  RichTextEditor: {
    react: `<RichTextEditor defaultValue="<p>正文</p>" onChange={({ html, text }) => save(html, text)} />`,
    vue: `<AxiomRichTextEditor v-model="html" @change="save" />`,
    props: [["value / modelValue", "string（仅安全 HTML）", "—"], ["onChange / @change", "({ html, text }) => void", "—"], ["disabled / readOnly", "boolean", "false"], ["minHeight", "number", "140"]],
  },

};
