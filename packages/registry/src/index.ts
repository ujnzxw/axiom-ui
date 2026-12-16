/**
 * @file index.ts
 * @author zhaoxiaowei
 * @date 2026/12/15
 * @responsibility Maintain a searchable machine-readable manifest for agents, auditors and documentation.
 */
export type ComponentCategory = "foundation" | "input" | "navigation" | "layout" | "feedback" | "data" | "ai" | "visualization" | "content" | "workspace" | "knowledge" | "review";
export type ComponentMaturity = "stable" | "beta" | "experimental";
export type DocumentationState = "complete" | "partial" | "pending";
export type MigrationState = "none" | "planned" | "partial" | "migrated";
export interface ComponentManifest {
  name: string;
  slug: string;
  category: ComponentCategory;
  summary: string;
  frameworks: readonly ["react", "vue"];
  status: ComponentMaturity;
  className: string;
  states: readonly string[];
  accessibility: readonly string[];
  avoid: string;
  packageName: string;
  vuePackageName: string;
  source: string;
  research: string;
  themes: readonly string[];
  headless: string;
  docs: DocumentationState;
  tests: readonly string[];
  consumerMigration: MigrationState;
  limitations: string;
  alsoAvailableIn?: readonly string[];
}

type Row = readonly [name: string, category: ComponentCategory, summary: string, className: string, states: string, accessibility: string, avoid: string];
const rows: readonly Row[] = [
  ["Button","foundation","触发单一明确操作","ax-button","default,hover,active,focus,disabled,loading","保留原生 button 语义；图标补充文本或可访问名称","同屏放置多个主按钮"],
  ["IconButton","foundation","仅用图标表达紧凑操作","ax-icon-button","default,hover,focus,disabled,loading","必须提供 accessible label；Tooltip 只作补充","用字符箭头代替图标"],
  ["ButtonGroup","foundation","把紧密相关的动作组成一组","ax-button-group","default,disabled","提供 group 语义和组标题","把无关操作拼成工具栏"],
  ["Link","foundation","跳转到其他资源或页面","ax-link","default,hover,focus,visited","保持可辨识的下划线或焦点，外链说明目标","用链接执行数据写入"],
  ["Icon","foundation","展示 Axiom 内置矢量图标","ax-icon","default","装饰性图标 aria-hidden；有含义时提供 label","拼接不可信 SVG 字符串"],
  ["Avatar","foundation","表示人的身份或实体","ax-avatar","image,fallback","图片提供 alt，失败时保留可读缩写","用头像替代姓名"],
  ["Badge","foundation","呈现简短状态或计数","ax-badge","neutral,brand,success,warning,danger,info,accent","颜色之外同时给文字或图标含义","只靠颜色传达状态"],
  ["Tag","foundation","标注分类、标签或筛选条件","ax-tag","neutral,brand,success,warning,danger,info,accent","删除类标签提供独立可访问按钮","把长段落塞入标签"],
  ["Divider","foundation","分隔相关内容或工具组","ax-divider","horizontal,vertical","保留 hr 语义，装饰性分隔标记 hidden","用大量分割线代替信息层级"],
  ["Typography","foundation","用统一字阶组织标题和正文","ax-typography","display,page-title,section-title,body,label,caption,metadata,code","维持标题层级和可读行长；不要跳级","为每个页面自定义字号"],
  ["Spinner","foundation","表示短时且无具体进度的加载","ax-spinner","spinning","提供 role=status 或与 aria-busy 关联","无状态地在后台永久旋转"],
  ["Skeleton","foundation","在布局稳定的加载期占位","ax-skeleton","shimmer,reduced-motion","aria-hidden 占用率；容器报告加载态","模拟与最终布局不同的骨架"],
  ["Progress","foundation","表达已知或未知完成比例","ax-progress","determinate,indeterminate","设置 progressbar 名称和值域","把未知进度伪装成百分比"],
  ["Kbd","foundation","展示实际可执行的键盘快捷键","ax-kbd","default","文案必须与同一命令定义一致","展示并不存在的快捷键"],
  ["ScrollArea","foundation","限定局部滚动并隔离滚动链","ax-scroll-area","overflow,contain","可聚焦滚动区域提供名称","制造嵌套的全页滚动"],
  ["Input","input","采集单行文本或数字","ax-input","default,hover,focus,invalid,disabled,readonly","通过 Field 关联 label、hint 和错误","仅用 placeholder 代替标签"],
  ["Textarea","input","采集多行文本","ax-textarea","default,focus,invalid,disabled","错误与控件建立 aria-describedby 关联","无限撑高破坏页面滚动"],
  ["Select","input","从受控选项中选择一个值","ax-select","default,focus,invalid,disabled","保留原生键盘行为与可读 option 文本","为少量选项伪造复杂下拉"],
  ["Checkbox","input","多选或确认条件","ax-check","unchecked,checked,disabled","关联可见标签与说明","点击整个段落执行危险操作"],
  ["Radio","input","从互斥选项中选择一个","ax-check","unchecked,checked,disabled","同组共享 name 与组标签","允许取消唯一必选项"],
  ["Switch","input","立即生效的二元设置","ax-switch","off,on,focus,disabled","使用 switch 语义并保留可见标签","要求保存后才生效的字段用开关"],
  ["Slider","input","在连续区间内选择数值","ax-slider","default,focus,disabled","展示当前值或范围","缺少精确输入替代"],
  ["Field","input","组合标签、控件、提示和错误","ax-field","default,error,disabled","label 关联控件；错误使用 role=alert 或描述关联","错误只出现在顶部 Toast"],
  ["FileUpload","input","选择或拖放本地文件","ax-file-upload","default,dragover,disabled","键盘可触发并说明大小、类型和去向","上传前隐藏外发范围"],
  ["Combobox","input","输入筛选并从建议项中选择单个值","ax-combobox","closed,open,filtered,selected,disabled,empty","输入框使用 combobox 语义并关联 listbox；方向键移动、Enter 确认、Escape 关闭","在选项多且需要自由输入时强迫用户逐项滚动"],
  ["AppShell","layout","组织全局导航和主工作区","ax-app-shell","expanded,collapsed,mobile","提供跳到主内容的路径与地标","用 div 堆出多层容器"],
  ["Sidebar","layout","承载产品导航与上下文切换","ax-sidebar","expanded,collapsed,mobile","导航具备 aria-label，当前项使用 aria-current","在侧栏复制主区全部信息"],
  ["Header","layout","提供当前页面标题与关键动作","ax-header","sticky,mobile","维持页面唯一 h1 和可定位控件","把所有按钮都塞进标题栏"],
  ["Toolbar","layout","组织对当前集合的操作","ax-toolbar","wrap,overflow","提供 toolbar 语义与分组","把筛选表单和批量动作混在一起"],
  ["Nav","navigation","在主要信息区域间切换","ax-nav","item,hover,active","nav 地标、当前页 aria-current、键盘顺序自然","把切换误实现成按钮却保留链接样式"],
  ["Breadcrumb","navigation","显示层级位置并支持回退","ax-breadcrumb","default,truncated","有序列表与当前页 aria-current","替代主导航"],
  ["Tabs","navigation","在同层内容间切换并保留上下文","ax-tabs","selected,focus,disabled,overflow","tablist/tab/tabpanel 关系与键盘切换","把独立路由强塞进标签页"],
  ["SegmentedControl","navigation","切换少量互斥视图或筛选","ax-segmented","selected,hover,focus","使用 pressed 或 radio 语义并给组名称","用于超过五个长标签"],
  ["Pagination","navigation","浏览分页数据并保留筛选","ax-pagination","current,disabled","当前页 aria-current，边界按钮禁用","分页后丢失查询条件"],
  ["SplitPane","layout","并列列表和详情或主从工作区","ax-split-pane","wide,stacked","窄屏退化单列且保持唯一滚动责任","两个区域同时争抢滚动"],
  ["Accordion","layout","渐进展开补充信息","ax-accordion","closed,open","使用原生 details/summary 或等价 ARIA","隐藏完成任务必需的主操作"],
  ["Alert","feedback","就地说明需要持续看到的提示或错误","ax-alert","info,success,warning,danger","严重错误 role=alert，标题说明结果与下一步","可恢复错误仅用自动消失 Toast"],
  ["Banner","feedback","展示页面级持续事件或状态","ax-banner","neutral,brand,success,warning,danger,info","允许关闭时保留可再次访问的信息","无关通知占据全局顶部"],
  ["Dialog","feedback","要求用户专注完成确认或短任务","ax-dialog","open,closed","模态语义、初始焦点、Escape、焦点恢复","用弹窗承载长流程"],
  ["Drawer","feedback","从边缘打开补充编辑或检查面板","ax-drawer","right,left,open,closed","模态标记、关闭控制、窄屏安全宽度","层级抽屉叠三层"],
  ["Toast","feedback","短暂确认非关键操作并支持撤销","ax-toast","info,success,warning,danger","polite 区域、关闭控制、足够停留时间","用 Toast 承载必须处理授权"],
  ["Tooltip","feedback","为控件补充简短说明而不替代可访问名称","ax-tooltip","closed,open,focus,escape","以 aria-describedby 关联说明；Escape 可关闭，触控不能只依赖悬浮","在提示中放必须操作的按钮或长段说明"],
  ["Menu","feedback","展示针对对象的命令集合","ax-menu","hover,focus,disabled,danger","menu/menuitem、Escape 与方向键、焦点返回","把导航链接伪装成菜单命令"],
  ["Popover","feedback","按触发器定位的通用浮层容器","ax-popover","open,closed,top,bottom,left,right,controlled,hover","浮层有可访问名称；外部点击与 Escape 可关闭，Escape 后焦点返回触发器","用于长流程或缺少清晰触发器关系的内容"],
  ["HoverCard","feedback","在悬浮或聚焦延迟展示补充信息","ax-hover-card","closed,open,delayed,focus,escape","触发元素通过 aria-describedby 关联详情；支持延迟、Escape 与焦点返回","承载必须填写的表单、授权或主操作"],
  ["ContextMenu","feedback","在指针或键盘位置呈现上下文命令","ax-context-menu","open,closed,disabled,danger","菜单拥有标签；方向键、Home/End 与 Escape 可用，关闭后归还焦点","把唯一关键操作藏在右键菜单"],
  ["CommandPalette","feedback","按名称或关键词搜索并执行命令","ax-command-palette","open,closed,search,grouped,empty,disabled","组合框与 listbox 关系、方向键/Enter/Escape、原生模态对话语义","伪造命令结果或使用不可访问的自绘输入"],
  ["DateRangePicker","input","按起止日期选择时间区间","ax-date-picker","closed,open,single,range,disabled,clear","触发按钮声明弹出语义；方向键移动日期，Escape 关闭并归还焦点","用两个独立自由文本输入冒充日期区间"],
  ["TreeSelect","input","从可展开的层级节点中选择单个值","ax-tree-select","closed,open,expanded,collapsed,search,disabled,selected","树节点保留层级与选中状态；方向键遍历、Enter 选择、Escape 关闭","把深层树强制展平成无序标签"],
  ["VirtualDataGrid","data","在固定视口内按需渲染大量同高数据行","ax-virtual-grid","scroll,windowing,selected,empty,keyboard","网格保留行/列计数、表头与选中行；键盘上下移动并滚动到可见区","把十万行一次性挂载到 DOM"],
  ["RichTextEditor","input","以安全白名单编辑轻量格式化文本","ax-rich-text","editable,readonly,disabled,formatted,plain-paste","工具栏按钮提供名称和按下状态；粘贴只接收纯文本，输出移除脚本、属性与危险节点","把未净化 HTML 直接渲染或保存"],
  ["EmptyState","feedback","解释为什么为空以及下一步","ax-empty","default,action","标题和操作具备语义，装饰图标隐藏","只展示空白插画"],
  ["Statistic","data","突出单个关键指标及其变化","ax-statistic","neutral,up,down","数字对齐，变化同时给符号和文字","缺少口径和时间的孤立数字"],
  ["DataTable","data","高密度展示可比较记录","ax-table","default,compact,loading,empty","caption、列标题、空态与窄屏滚动责任","移动端挤压成不可读列"],
  ["List","data","展示无需列对齐的相关条目","ax-list","default,hover","使用列表语义与可读焦点","所有列表都做成卡片"],
  ["DescriptionList","data","展示对象的键值事实","ax-description-list","default","使用 dl/dt/dd 语义","用占位值掩盖缺失数据"],
  ["Timeline","data","按时间表达已发生事件","ax-timeline","default,active,success,danger","有序列表与真实时间戳","伪造未发生的步骤"],
  ["CodeBlock","data","展示可复制的代码或命令","ax-code-block","default,overflow","等宽字体、局部滚动、语言标注","把可执行用户输入作为 HTML 注入"],
  ["Tree","data","展示可展开的层级结构","ax-tree","expanded,collapsed","树语义与层级指示","无必要地给树加拖拽"],
  ["Conversation","ai","承载对话线程和输入区","ax-conversation","empty,streaming,ready","对话地标、内容顺序与滚动锚点","自动滚动打断用户阅读"],
  ["Message","ai","区分用户、助手和系统消息","ax-message","user,assistant,system,streaming","作者可见，流式区域报告忙碌","用气泡包裹所有助手内容"],
  ["StreamingText","ai","显示真实流入的文本增量","ax-streaming-text","streaming,complete","aria-busy 仅在真实流打开时为真","用定时器伪造输出"],
  ["ThinkingIndicator","ai","显示运行时正在思考的有依据状态","ax-thinking","processing,reduced-motion","状态文案与 aria-live；不展示隐藏推理","把思考时长做成装饰动画"],
  ["Composer","ai","输入并提交任务或消息","ax-composer","empty,draft,busy,disabled","输入法组合期不发送；Enter 与 Shift+Enter 明确","在忙碌时仍允许重复提交"],
  ["Suggestion","ai","提供简短可选的下一步","ax-suggestion","default,hover,focus","使用按钮语义，文本即动作","制造用户没问过的长段落"],
  ["ToolCall","ai","展示真实工具调用及状态","ax-tool-call","running,waiting,success,error","名称、摘要和状态可读，详情可展开","暴露令牌或隐藏参数"],
  ["ExecutionTimeline","ai","按实际事件顺序展示执行过程","ax-execution-timeline","pending,running,waiting,success,error,cancelled","有序列表、真实事件时间与状态","前端补造工具步骤"],
  ["TaskPlan","ai","展示运行时提供的任务步骤","ax-task-plan","pending,running,complete,failed","步骤状态图标和文字同时表达","把计划伪装成已完成结果"],
  ["TaskProgress","ai","展示可验证的任务完成度","ax-task-progress","determinate,indeterminate","进度值来自真实任务状态","用随机百分比制造进展"],
  ["ApprovalRequest","ai","请求用户明确授权敏感动作","ax-approval","waiting,approved,rejected,busy","说明动作、对象和后果；焦点可到达","授权只能通过 Toast 撤销"],
  ["Citation","ai","把回答片段关联到可核查来源","ax-citation","linked,static","链接提供完整来源名称","编造不存在的引用"],
  ["SourceList","ai","列出回答使用的依据","ax-source-list","default,empty","来源标题和定位可访问","只给域名不给来源"],
  ["Artifact","ai","承载可预览、下载或继续处理的成果","ax-artifact","ready,generating,error","标题、状态和操作可读，预览安全隔离","执行未提供的文件操作"],
  ["ContextUsage","ai","显示已知上下文或 Token 用量","ax-usage","normal,warning,danger","文本百分比与进度含义并存","在数据缺失时伪造占用"],
];

type AdvancedRow = readonly [name: string, category: ComponentCategory, summary: string, className: string, states: string, accessibility: string, avoid: string, suite: keyof typeof advancedSuites];

const sharedThemes = ["default", "monochrome", "sand", "slate", "light", "dark"] as const;
const advancedSuites = {
  charts: {
    reactPackage: "@ujnzxw/axiom-charts/react", vuePackage: "@ujnzxw/axiom-charts/vue",
    source: "Axiom 独立 SVG 图表几何与可选模块", research: "比较 ECharts、Recharts、visx 的图表分工，拆分设计 Token、主题默认值、图表配置和数据",
    headless: "纯几何与数据模型可从包根入口使用；SVG 视觉层位于 ./react 与 ./vue", tests: "React/Vue jsdom 几何与语义测试；主题对比度检查",
    limitations: "当前不含跨系列十字准星、刷选缩放和大数据降采样；SVG 提示以焦点与安全文本呈现",
  },
  markdown: {
    reactPackage: "@ujnzxw/axiom-markdown/react", vuePackage: "@ujnzxw/axiom-markdown/vue",
    source: "Axiom 安全 Markdown AST 与阅读组件", research: "对照 CommonMark 的块级语义与成熟阅读界面，采用结构化节点，不执行原始 HTML",
    headless: "包根入口导出安全 AST、标题提取与解析选项；视觉渲染位于 ./react 与 ./vue", tests: "React/Vue jsdom 安全解析、危险链接、局部表格溢出和流式完整性测试",
    limitations: "Math 是可访问文本排版，不包含 KaTeX 排版引擎；语法高亮为基础词法着色",
  },
  workspace: {
    reactPackage: "@ujnzxw/axiom-workbench/react", vuePackage: "@ujnzxw/axiom-workbench/vue",
    source: "Axiom 可序列化布局模型与受控工作区组件", research: "比较可调整面板、可停靠布局和标签拖放的成熟交互，保留浏览器原生拖放与键盘操作",
    headless: "包根入口提供布局、标签、尺寸恢复与序列化契约；持久化由消费者负责", tests: "React/Vue jsdom 布局恢复、调整、折叠、最大化和键盘重排测试",
    limitations: "当前支持矩形分栏和同组标签重排，不包含跨窗口、自由坐标停靠或跨进程同步",
  },
  commands: {
    reactPackage: "@ujnzxw/axiom-workbench/react", vuePackage: "@ujnzxw/axiom-workbench/vue",
    source: "Axiom 命令注册表、作用域、快捷键归一化与呈现层", research: "比较现代命令面板和作用域快捷键系统，业务执行与系统注册留给宿主",
    headless: "命令注册、搜索、作用域、平台归一化与冲突检测不依赖渲染层", tests: "React/Vue jsdom 搜索、禁用、作用域、捕获与冲突测试",
    limitations: "不拦截浏览器或操作系统保留快捷键，不持久化用户键位，也不执行应用业务命令",
  },
  notifications: {
    reactPackage: "@ujnzxw/axiom-workbench/react", vuePackage: "@ujnzxw/axiom-workbench/vue",
    source: "Axiom 纯受控通知中心", research: "比较持久通知收件箱的类别、未读、批量选择、时间分组和恢复状态",
    headless: "通知模型、筛选和时间分组为纯函数；组件仅发出事件和受控选择", tests: "React/Vue jsdom 筛选、未读、批量、分组及空/错误状态测试",
    limitations: "不提供推送、数据库、实时订阅或服务端已读同步",
  },
  knowledge: {
    reactPackage: "@ujnzxw/axiom-workbench/react", vuePackage: "@ujnzxw/axiom-workbench/vue",
    source: "Axiom 通用记忆和知识浏览交互", research: "提炼列表、卡片、编辑、检查器与资源选择模式，避免绑定存储协议",
    headless: "记忆和知识资源使用调用方传入的数据与回调查询，不假设存储结构", tests: "React/Vue jsdom 选择、搜索、编辑、空态与资源元数据测试",
    limitations: "不含向量检索、知识图谱、模型写入、来源鉴权和业务同步",
  },
  review: {
    reactPackage: "@ujnzxw/axiom-workbench/react", vuePackage: "@ujnzxw/axiom-workbench/vue",
    source: "Axiom 执行轨迹、结构化数据、差异和成果审阅组件", research: "对照用户视图与技术事件双轨、行差异、版本切换和交付回执模式",
    headless: "事件、筛选、差异和回执数据均为调用方提供的受控值", tests: "React/Vue jsdom 筛选、折叠、版本、批准/拒绝和回执测试",
    limitations: "不判定敏感字段、不授权原始事件访问，也不执行真实业务审批",
  },
  forms: {
    reactPackage: "@ujnzxw/axiom-react", vuePackage: "@ujnzxw/axiom-vue",
    source: "Axiom 原生语义表单控件与统一控件外观", research: "比较原生表单、可搜索选择器、级联与服务端上传队列，复用已有 Combobox 与 Field 契约",
    headless: "日期时间保留原生输入语义；选择器和上传队列采用受控值与事件契约", tests: "React/Vue jsdom 键盘、受控值、边界、错误、清空和上传队列回调测试",
    limitations: "日期时间不提供自定义日历弹层；上传只管理队列和意图，传输由外部适配器实现",
  },
  grid: {
    reactPackage: "@ujnzxw/axiom-react", vuePackage: "@ujnzxw/axiom-vue",
    source: "Axiom 高级 DataGrid；与现有 VirtualDataGrid 并存", research: "对照成熟数据网格的排序、筛选、固定列、列调整、分组、虚拟化和服务端受控模式",
    headless: "排序、筛选、分页和列状态可由调用方受控，交互仅发出意图", tests: "React/Vue jsdom 多列排序、筛选、键盘调整、虚拟窗口、分组、分页与服务端模式测试",
    limitations: "尚未实现嵌套表头、树形数据行、可编辑单元格和公式计算；服务端请求由消费者管理",
  },
} as const;

const advancedRows: readonly AdvancedRow[] = [
  ["ChartContainer","visualization","统一图表标题、说明、加载、空态与图例框架","ax-chart","default,loading,empty","标题与说明形成可访问名称和描述","让业务卡片重复实现图表状态","charts"],
  ["ChartLegend","visualization","以文本与色块解释图表系列","ax-chart-legend","default,wrap","不单独依赖颜色区分系列","省略系列名称或把图例当操作按钮","charts"],
  ["ChartTooltip","visualization","为图表数据点提供可聚焦的详情","ax-chart-tooltip","hidden,visible","数值和单位以文本表达","用只悬停可见的提示承载关键结论","charts"],
  ["LineChart","visualization","展示连续区间的趋势","ax-chart__svg","default,empty,loading","提供图表名称与等价数据摘要","用截断纵轴夸大微小变化","charts"],
  ["AreaChart","visualization","强调连续数值的累计与分组","ax-chart__svg","default,empty,loading","重叠系列仍可显式分辨","用面积遮盖其他系列而不说明","charts"],
  ["BarChart","visualization","比较离散分类的数量","ax-chart__svg","default,empty,loading","分类标签保持可读","使用倾斜三维柱形","charts"],
  ["HorizontalBarChart","visualization","比较较多分类或长名称","ax-chart__svg","default,empty,loading","长分类可换行或被完整读取","为少量短标签增加冗余方向选择","charts"],
  ["Sparkline","visualization","在受限空间呈现单一趋势","ax-chart__svg","default,empty","父级提供真实指标与变化说明","省略基线导致趋势误读","charts"],
  ["PieChart","visualization","展示少量部分的组成","ax-chart__svg","default,empty","扇区类别和图例文字对应","用饼图比较超过七个精确数值","charts"],
  ["DonutChart","visualization","在环形中心展示总量或单一关键值","ax-chart__svg","default,empty","中心信息不是唯一的数据说明","把中心数字伪装成图表自动计算结果","charts"],
  ["ScatterChart","visualization","展示两个连续维度的分布与相关","ax-chart__svg","default,empty","坐标轴、单位与点数量可读","由散点图推断未经验证的因果","charts"],
  ["RadarChart","visualization","比较少数对象在多个维度上的轮廓","ax-chart__svg","default,empty","轴名称与尺度清晰","用超过八个轴或面积遮盖精度","charts"],
  ["Heatmap","visualization","按行列与强度展示密集矩阵","ax-chart__heatmap","default,empty","提供可读数值与视觉强度双重编码","只靠低对比颜色区分数值","charts"],
  ["Gauge","visualization","展示有明确范围的关键指标","ax-chart__gauge","default,empty","同时显示数值、单位、范围与标签","对没有上限的指标制造仪表盘","charts"],
  ["MiniTrend","visualization","在指标卡内组合迷你趋势、变化与标签","ax-chart--mini","default,empty","趋势语义与文字变化同时存在","在紧凑卡片里隐藏数据时间口径","charts"],
  ["Markdown","content","把安全 Markdown AST 渲染为结构化内容","ax-markdown","default,streaming","保留标题层级、列表和链接语义","把原始 HTML 交给注入入口","markdown"],
  ["MarkdownViewer","content","面向中文长文的带目录阅读界面","ax-markdown-viewer","default,toc,empty","标题可生成目录并保持可读顺序","隐藏目录或制造不可读的行长","markdown"],
  ["StreamingMarkdown","content","投影真实流入且可能暂不完整的 Markdown","ax-markdown--streaming","idle,streaming,complete","仅由 busy 报告流状态","用计时器伪造源源不断的内容","markdown"],
  ["SyntaxHighlight","content","为代码文本提供轻量词法着色与复制","ax-markdown-code","default,copy,overflow","代码保持可复制文本与局部滚动","把未经信任的标记作为 HTML 插入","markdown"],
  ["InlineCode","content","在正文中区分短代码与普通文字","ax-inline-code","default,wrap","不改变文本的可选择性与朗读顺序","为长段落使用行内代码样式","markdown"],
  ["Math","content","以可访问文本呈现数学表达式","ax-math","inline,block","提供 label 或保留原始表达式","把未验证输入交给可执行排版脚本","markdown"],
  ["Table","content","渲染带标题和对齐关系的 Markdown 表格","ax-markdown-table","default,overflow","caption 与表头语义完整","让宽表撑破阅读容器","markdown"],
  ["RichContent","content","为结构化富内容提供统一排版边界","ax-rich-content","default,overflow","只承载受信任的节点或受控内容","接收未经净化的任意 HTML","markdown"],
  ["DocumentViewer","content","组合标题、元信息、目录与只读正文","ax-document-viewer","default,loading,empty","文档标题与元信息可被辅助技术读取","把业务文件权限交给展示组件","markdown"],
  ["SplitView","workspace","组织可调整比例的水平或垂直双区域","ax-split-view","horizontal,vertical,resized","分隔器可聚焦并用键盘调整","在两个区域同时制造全页滚动","workspace"],
  ["ResizablePanel","workspace","以最小最大尺寸约束可调整面板","ax-resizable-panel","expanded,collapsed,resizing","折叠与尺寸变化具有可访问名称","允许面板缩成不可恢复的零宽度","workspace"],
  ["PanelGroup","workspace","管理多个可调整和可折叠面板","ax-panel-group","default,resizing","面板标题与分隔器建立名称关系","把无关浮层塞进常驻面板组","workspace"],
  ["Workspace","workspace","提供可恢复的通用多区域工作台","ax-workspace","default,restored,empty","区域各有地标与可辨认标题","在组件内绑定产品业务工作区","workspace"],
  ["DockLayout","workspace","以可折叠、最大化和调整的结构组织停靠区域","ax-dock-layout","default,collapsed,maximized","最大化与恢复保持焦点和可撤销路径","提供无法用键盘完成的唯一拖放操作","workspace"],
  ["TabGroup","workspace","在面板内管理可切换与恢复的标签","ax-tab-group","selected,empty,overflow","使用 tab 关系并支持方向键","让关闭标签的动作依赖微小像素目标","workspace"],
  ["DraggableTabs","workspace","支持拖拽与键盘重排的标签集合","ax-draggable-tabs","default,dragging,disabled","拖拽不是重排的唯一方式","在指针移动中立即提交不可逆业务变化","workspace"],
  ["PanelHeader","workspace","统一工作面板的标题与操作区域","ax-panel-header","default,collapsed","标题层级清晰，动作具备名称","让面板头部承担页面唯一 h1","workspace"],
  ["PanelToolbar","workspace","组织针对当前面板的紧凑操作","ax-panel-toolbar","default,wrap","toolbar 语义并保留键盘顺序","混入整个产品的全局导航","workspace"],
  ["Command","navigation","声明可搜索、可禁用并可执行的命令数据","ax-command","enabled,disabled","名称与动作结果以文本表达","在数据对象中偷偷执行权限判断","commands"],
  ["CommandGroup","navigation","按稳定语义分组呈现命令","ax-command-group","default,empty","分组拥有可读名称","按单个用户临时偏好打乱组","commands"],
  ["CommandRegistry","navigation","搜索和解析调用方注册的命令","ax-command-registry","default,empty,disabled","禁用原因可被读出","把业务命令硬编码进组件","commands"],
  ["CommandScope","navigation","按上下文限定命令可见性与执行作用域","ax-command-scope","active,inactive","当前作用域可由辅助技术理解","依赖焦点位置猜测业务作用域","commands"],
  ["Shortcut","navigation","归一化展示跨平台快捷键","ax-shortcut","default,disabled","符号与平台键名都可理解","展示应用并未注册的快捷键","commands"],
  ["ShortcutRecorder","navigation","让用户记录新的按键组合","ax-shortcut-recorder","idle,recording,captured,error","录制状态有文本且可取消","自动占用操作系统保留快捷键","commands"],
  ["ShortcutConflict","navigation","说明快捷键与其他作用域的冲突","ax-shortcut-conflict","clear,conflict","冲突对象与解决选择可读","静默覆盖更具体的快捷键","commands"],
  ["KeyboardHints","navigation","按真实注册命令汇总键盘提示","ax-keyboard-hints","default,empty","提示与命令名称成对出现","生成不存在的快捷键说明","commands"],
  ["NotificationCenter","feedback","组合通知筛选、列表、批量动作和状态","ax-notification-center","loading,empty,error,ready","整体状态变化用文字报告","直接绑定消息推送或业务 API","notifications"],
  ["NotificationList","feedback","按类别与时间分组呈现通知条目","ax-notification-list","default,grouped,empty","列表顺序与时间分组可朗读","用无限滚动隐藏关键未读","notifications"],
  ["NotificationItem","feedback","呈现单条通知、状态、动作和选择","ax-notification-item","unread,read,selected,action","未读不只依靠粗体或颜色","把破坏性批量动作放在行主体","notifications"],
  ["NotificationGroup","feedback","以可读时间标题组织通知","ax-notification-group","expanded,collapsed","分组标题与条目数量可读","按浏览器时区误标历史时间","notifications"],
  ["NotificationBadge","feedback","表达未读或分类计数","ax-notification-badge","zero,count,overflow","同时提供屏幕文本含义","只显示无上限的大数字","notifications"],
  ["NotificationFilter","feedback","按全部、未读或业务提供类别筛选","ax-notification-filter","all,unread,category","当前筛选和数量可读","筛选后丢失批量选择上下文","notifications"],
  ["NotificationActions","feedback","提供已读、删除与业务提供的批量操作","ax-notification-actions","default,disabled,busy","每个动作具有独立名称","组件自行执行删除或读取 API","notifications"],
  ["MemoryList","knowledge","浏览、搜索和选择通用记忆条目","ax-memory-list","default,selected,empty","选中项与列表名称可读","绑定具体记忆存储结构","knowledge"],
  ["MemoryCard","knowledge","以标题、摘要、标签和更新时间呈现记忆","ax-memory-card","default,selected","标签不是理解内容的唯一途径","把整段长文塞入紧凑卡片","knowledge"],
  ["MemoryEditor","knowledge","受控编辑记忆标题、正文、标签与范围","ax-memory-editor","edit,dirty,disabled,error","字段均有标签，错误就位显示","保存时直接调用后台存储","knowledge"],
  ["MemoryInspector","knowledge","查看选中记忆的完整内容与元数据","ax-memory-inspector","default,empty","元数据用描述列表语义","在检查器内隐藏用户主要编辑入口","knowledge"],
  ["KnowledgeBrowser","knowledge","组合主题导航、查询与资源浏览","ax-knowledge-browser","default,filtered,empty","主题与搜索状态可读","把知识引擎和检索协议嵌入展示层","knowledge"],
  ["KnowledgeSpace","knowledge","组织主题集合、条目与检查区域","ax-knowledge-space","default,empty","区域拥有可辨认地标","把个人与团队权限判断写进组件","knowledge"],
  ["TopicCollection","knowledge","展示可选知识主题及数量","ax-topic-collection","default,selected,empty","当前主题使用选中语义","用无法辨认的装饰色块充当主题","knowledge"],
  ["ContextResource","knowledge","描述可供引用的上下文资源","ax-context-resource","default,selected,disabled","来源、类型和状态以文字表达","暴露未授权的内部资源位置","knowledge"],
  ["ResourcePicker","knowledge","按查询和选择模式挑选上下文资源","ax-resource-picker","default,filtered,empty","选择与禁用原因可读","选择后自动外发或写入资源","knowledge"],
  ["SourceInspector","knowledge","检查来源标题、定位、摘要和元数据","ax-source-inspector","default,empty","来源定位保持可读与可追溯","把未验证内容标为可信来源","knowledge"],
  ["ExecutionTrace","review","按真实事件时间线投影执行轨迹","ax-execution-trace","running,complete,error,filtered","真实状态与时间顺序可读","补造运行步骤或隐藏推理","review"],
  ["TraceInspector","review","在友好视图与授权技术视图间检查轨迹","ax-trace-inspector","friendly,technical,empty","仅展示调用方明确提供的事件字段","默认暴露原始敏感事件","review"],
  ["TraceEvent","review","呈现单条结构化执行事件","ax-trace-event","pending,running,success,error,skipped","状态同时用文字表达","把事件描述写成未经证实的成功","review"],
  ["TraceFilter","review","按状态、类型或类别筛选执行事件","ax-trace-filter","default,filtered","筛选条件可读且可清除","筛选时改写原始事件集合","review"],
  ["EventDetail","review","以可访问方式展开事件事实和结构化字段","ax-event-detail","collapsed,expanded,empty","展开状态和字段名称可读","把令牌、密钥或隐藏参数直接显示","review"],
  ["StructuredDataViewer","review","安全展示键值、数组和嵌套结构","ax-structured-data-viewer","default,collapsed,overflow","结构与复制内容保持文本安全","用 HTML 注入渲染任意结构","review"],
  ["DiffViewer","review","逐行比较两个文本版本","ax-diff-viewer","unchanged,added,removed","差异同时用符号与文字说明","仅靠红绿颜色区分增删","review"],
  ["ArtifactReview","review","组合成果预览、版本切换与审阅决定","ax-artifact-review","pending,approved,rejected","审阅动作具有对象和后果名称","组件自行批准或写入业务系统","review"],
  ["ReviewPanel","review","组织差异、说明和审阅状态区域","ax-review-panel","default,empty,submitted","区域和动作均有可读名称","在未展示范围前默认确认","review"],
  ["DeliveryReceipt","review","记录并展示成果交付与审阅回执","ax-delivery-receipt","pending,complete,error","状态、时间和字段以清楚文本呈现","用装饰性成功动画代替真实回执","review"],
  ["NumberInput","input","精确采集受边界和精度约束的数字","ax-number-input","default,focus,invalid,disabled,readonly","保留数字输入语义并关联标签和错误","用无法精确键入的滑块替代数值输入","forms"],
  ["NumberStepper","input","通过输入与步进按钮调整数字","ax-number-stepper","default,focus,disabled,invalid","步进按钮有名称，边界状态明确","在自由连续数域上滥用离散步进","forms"],
  ["DatePicker","input","使用原生日期语义选择单日","ax-date-picker","default,focus,invalid,disabled,clear","标签和错误与原生输入关联","用自由文本伪装日期语义","forms"],
  ["TimePicker","input","使用原生时间语义选择时刻","ax-time-picker","default,focus,invalid,disabled,clear","保留时间输入可访问名称","假设未声明的时区","forms"],
  ["DateTimePicker","input","使用原生 date-time 语义选择本地日期时间","ax-date-time-picker","default,focus,invalid,disabled,clear","值格式与标签明确","把本地时间当成绝对 UTC 时间","forms"],
  ["SearchableSelect","input","在可搜索选择器中选择单个值","ax-searchable-select","closed,open,filtered,disabled,clear","复用 Combobox 键盘与 ARIA 关系","在下拉中隐藏当前已选值","forms"],
  ["MultiSelect","input","从选项集合选择并展示多个值","ax-multi-select","closed,open,selected,disabled,invalid","选中值与移除动作可单独理解","保留已被禁止或失效的选项","forms"],
  ["ClearableSelect","input","以原生选择语义选择并显式清空单值","ax-clearable-select","default,focus,invalid,disabled,clear","清空按钮具有名称且保留标签","允许清空必填值却不显示错误","forms"],
  ["CheckboxGroup","input","把相关复选项组织成语义字段集","ax-checkbox-group","default,selected,disabled,invalid","fieldset/legend 与环境错误关联","用独立复选框假装互斥选项","forms"],
  ["RadioGroup","input","组织互斥选择的单选字段集","ax-radio-group","default,selected,disabled,invalid","同组共享名称与图例","允许所有项同时取消","forms"],
  ["SwitchGroup","input","把相关立即生效设置组织成组","ax-switch-group","default,selected,disabled,invalid","每项保留独立开关名称","要求保存后生效的字段使用开关","forms"],
  ["Cascader","input","沿层级路径选择值","ax-cascader","closed,open,expanded,selected,disabled,clear","路径与失效选择可读","用多级悬停菜单隐藏返回和取消路径","forms"],
  ["Upload","input","组合文件选择区域与受控上传队列","ax-upload","empty,queued,uploading,error,complete","选择文件、取消与重试都有名称","在组件中偷偷开始网络传输","forms"],
  ["UploadQueue","input","展示文件任务、进度与取消重试动作","ax-upload-queue","empty,queued,uploading,error,success","进度状态不只依靠进度条颜色","移除正在传输任务却没有提示","forms"],
  ["UploadProgress","input","以进度条和数值描述单个上传任务","ax-upload-progress","uploading,success,error,paused","提供名称、数值与状态文本","在错误时仍显示满进度","forms"],
  ["FileDropzone","input","通过点击、键盘或拖放选择文件","ax-file-dropzone","default,dragover,disabled,invalid","拖放之外保留原生文件选择路径","只允许指针拖放而不提供键盘入口","forms"],
  ["DataGrid","data","受控排序、筛选、列调整、分组、分页与虚拟滚动的高级网格","ax-grid","default,sorted,filtered,grouped,loading,empty,error","保留表格语义、aria-sort、标签和键盘列调整","在服务端模式重复切片或伪造远端结果","grid"],
];

// 阶段由契约测试覆盖决定：只有经过交互与语义验证的基础组件标为 stable，其余先标 beta，避免目录统一宣称稳定。
const verifiedStable = new Set(["Button", "IconButton", "DataTable", "Tabs", "Combobox", "Tooltip", "Composer", "CodeBlock", "FileUpload", "Popover", "HoverCard", "ContextMenu", "CommandPalette", "VirtualDataGrid"]);

const legacyCatalog: readonly ComponentManifest[] = rows.map(([name, category, summary, className, states, accessibility, avoid]) => ({
  name, slug: name.replace(/([a-z0-9])([A-Z])/g, "$1-$2").toLowerCase(), category, summary,
  frameworks: ["react", "vue"], status: verifiedStable.has(name) ? "stable" : "beta", className, states: states.split(","), accessibility: accessibility.split("；"), avoid,
  packageName: "@ujnzxw/axiom-react", vuePackageName: "@ujnzxw/axiom-vue", source: "Axiom UI 原有公开组件", research: "首轮通用化与双产品视觉等价迁移形成的组件契约", themes: sharedThemes,
  headless: name === "Checkbox" || name === "Radio" || name === "Switch" || name === "Dialog" || name === "Tooltip" || name === "Menu" || name === "Tabs" ? "提供 unstyled 组合入口并保留原生语义" : "语义元素与可覆盖类名契约",
  docs: "complete", tests: ["React/Vue 交互或构建测试"], consumerMigration: "partial", limitations: name === "CodeBlock" || name === "Citation" ? "核心入口保留兼容实现；可选 Markdown 模块提供独立实现" : "当前以 jsdom 与组件契约测试为主，产品级浏览器覆盖以迁移报告为准",
  ...(name === "CodeBlock" || name === "Citation" ? { alsoAvailableIn: ["@ujnzxw/axiom-markdown/react", "@ujnzxw/axiom-markdown/vue"] } : {}),
}));

const advancedCatalog: readonly ComponentManifest[] = advancedRows.map(([name, category, summary, className, states, accessibility, avoid, suiteName]) => {
  const suite = advancedSuites[suiteName];
  return {
    name, slug: name.replace(/([a-z0-9])([A-Z])/g, "$1-$2").toLowerCase(), category, summary,
    frameworks: ["react", "vue"], status: name === "DataGrid" ? "beta" : "beta", className, states: states.split(","), accessibility: accessibility.split("；"), avoid,
    packageName: suite.reactPackage, vuePackageName: suite.vuePackage, source: suite.source, research: suite.research, themes: sharedThemes,
    headless: suite.headless, docs: "partial", tests: [suite.tests], consumerMigration: "none", limitations: suite.limitations,
  };
});

export const componentCatalog: readonly ComponentManifest[] = [...legacyCatalog, ...advancedCatalog];

export function getComponent(nameOrSlug: string): ComponentManifest | undefined { const needle = nameOrSlug.toLowerCase().replace(/[-\s]/g, ""); return componentCatalog.find((item) => item.name.toLowerCase() === needle || item.slug.replace(/-/g, "") === needle); }
export function searchComponents(query: string, category?: ComponentCategory): ComponentManifest[] { const needle = query.trim().toLowerCase(); return componentCatalog.filter((item) => (!category || item.category === category) && (!needle || `${item.name} ${item.summary} ${item.states.join(" ")}`.toLowerCase().includes(needle))); }
export const catalogStats = Object.freeze({ total: componentCatalog.length, categories: Object.fromEntries([...new Set(componentCatalog.map((item) => item.category))].map((category) => [category, componentCatalog.filter((item) => item.category === category).length])) });
