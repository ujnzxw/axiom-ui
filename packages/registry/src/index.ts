/**
 * @file index.ts
 * @author zhaoxiaowei
 * @date 2026/12/15
 * @responsibility Maintain a searchable machine-readable manifest for agents, auditors and documentation.
 */
export type ComponentCategory = "foundation" | "input" | "navigation" | "layout" | "feedback" | "data" | "ai";
export type ComponentMaturity = "stable" | "beta" | "experimental";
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

// 阶段由契约测试覆盖决定：只有经过交互与语义验证的基础组件标为 stable，其余先标 beta，避免目录统一宣称稳定。
const verifiedStable = new Set(["Button", "IconButton", "DataTable", "Tabs", "Combobox", "Tooltip", "Composer", "CodeBlock", "FileUpload", "Popover", "HoverCard", "ContextMenu", "CommandPalette", "VirtualDataGrid"]);

export const componentCatalog: readonly ComponentManifest[] = rows.map(([name, category, summary, className, states, accessibility, avoid]) => ({
  name, slug: name.replace(/([a-z0-9])([A-Z])/g, "$1-$2").toLowerCase(), category, summary,
  frameworks: ["react", "vue"], status: verifiedStable.has(name) ? "stable" : "beta", className, states: states.split(","), accessibility: accessibility.split("；"), avoid,
}));

export function getComponent(nameOrSlug: string): ComponentManifest | undefined { const needle = nameOrSlug.toLowerCase().replace(/[-\s]/g, ""); return componentCatalog.find((item) => item.name.toLowerCase() === needle || item.slug.replace(/-/g, "") === needle); }
export function searchComponents(query: string, category?: ComponentCategory): ComponentManifest[] { const needle = query.trim().toLowerCase(); return componentCatalog.filter((item) => (!category || item.category === category) && (!needle || `${item.name} ${item.summary} ${item.states.join(" ")}`.toLowerCase().includes(needle))); }
export const catalogStats = Object.freeze({ total: componentCatalog.length, categories: Object.fromEntries([...new Set(componentCatalog.map((item) => item.category))].map((category) => [category, componentCatalog.filter((item) => item.category === category).length])) });
