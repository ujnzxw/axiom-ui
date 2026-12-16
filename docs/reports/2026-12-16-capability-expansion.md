---
type: report
status: delivered-beta
updated: 2026-12-16
project: Axiom-UI
---

# Axiom UI 高级能力扩增交付报告

## 结论

本轮已在原工程中新增 85 个逻辑能力条目，使机器可读目录从 74 项增长到 **159 项**。React、Vue、共享样式、设计 Token、文档站、模板、Agent 注册表、自动化测试、本地发布包与两套产品的统一图标入口均已完成对应接入。

本轮新增条目全部保持 **beta**。目录目前有 14 项 stable 与 145 项 beta；85 项新增能力文档为 partial，消费者迁移为 none。构建与交互契约通过不等于真实产品已达到生产可用，本报告不混用这些状态。

完整逐项矩阵见 [2026-12-16-capability-matrix.md](./2026-12-16-capability-matrix.md)，它由 `pnpm reports:matrix` 从 registry 生成。

## 1. 能力建设

| 领域 | 本轮到位的通用能力 | 主要实现 | 边界与未完成项 |
| --- | --- | --- | --- |
| 图表 | ChartContainer、ChartLegend、ChartTooltip、折线、面积、柱状、横向柱状、Sparkline、MiniTrend、饼图、环形图、散点、雷达、热力与仪表 | `@ujnzxw/axiom-charts` 的 core、React、Vue 与独立样式 | 独立 SVG；尚无跨系列十字准星、缩放松绑、大数据降采样；不引入 ECharts 等重依赖 |
| Markdown 与内容 | Markdown、Viewer、流式 Markdown、CodeBlock、SyntaxHighlight、InlineCode、Math、Table、Citation、RichContent、DocumentViewer | `@ujnzxw/axiom-markdown` | 安全 AST；原始 HTML 只作文本；Math 是文本排版，高亮为轻量词法；不宣称完整 TeX 或编辑器级高亮 |
| 工作区 | SplitView、ResizablePanel、PanelGroup、Workspace、DockLayout、TabGroup、DraggableTabs、PanelHeader、PanelToolbar | `@ujnzxw/axiom-workbench` | 尺寸、折叠、最大化、重排、版本化布局序列化；持久化归消费者；尚无跨窗口或自由坐标停靠 |
| 命令与快捷键 | Command、Group、Registry、Scope、Palette、Shortcut、Recorder、Conflict、KeyboardHints | 工作台可选模块 | 搜索、作用域、平台归一化、冲突与录制；业务执行、权限和系统级保留键仍归宿主 |
| 通知中心 | Center、List、Item、Group、Badge、Filter、Actions | 工作台可选模块 | 分类、未读、时间分组、批量与加载/空/错误；不绑定推送、数据库或 API |
| 记忆与知识 | List、Card、Editor、Inspector、KnowledgeBrowser、KnowledgeSpace、TopicCollection、ContextResource、ResourcePicker、SourceInspector | 工作台可选模块 | 受控数据与交互模式；不绑定向量库、模型、权限或存储结构 |
| 执行轨迹与审阅 | ExecutionTrace、Inspector、Event、Filter、EventDetail、StructuredDataViewer、DiffViewer、ArtifactReview、ReviewPanel、DeliveryReceipt | 工作台可选模块 | 友好/技术视图、筛选、行 Diff、版本、审阅与回执；原始事件授权和真实审批由可信运行时负责 |
| 高级表单 | NumberInput/Stepper、日期、时间、本地日期时间、SearchableSelect、MultiSelect、ClearableSelect、三类选择组、Cascader、FileDropzone、Upload、Queue、Progress | React、Vue 与核心 CSS | 原生日期时间语义；上传队列完全受控，传输由外部适配器负责 |
| 高级表格 | DataGrid 与既有 VirtualDataGrid | React、Vue、`grid.css` | 排序、多列排序、筛选、列宽/显隐/重排/固定、选择、展开、分组、分页、虚拟化、服务端模式与状态；尚无嵌套表头、树形行、可编辑单元格和公式 |
| Tokens | circle radius、squircle、round、四类 inset treatment、图表尺寸/字体/线宽/柱形/图例/动画与图表语义色 | tokens JSON、DTCG、CSS 与 Theme Engine | `.ax-squircle` 在不支持 `corner-shape` 的浏览器退回普通圆角；业务数据与尺度不进入 Tokens |
| Headless 与 Primitives | React/Vue `/headless` 入口内的原生 Checkbox、Radio、Switch、Input、Select、Textarea、Dialog、Tooltip、Menu、Tabs | 两个核心框架包 | 保留原生角色、表单、焦点和键盘，不默认输出 Axiom 控件视觉类；这不是把所有样式组件冒充 Headless |
| 页面模板 | Collection、Master-Detail、Detail、Activity、Editor、Analytics、Knowledge Workspace、Review Workspace、Notification Inbox，并保留原 8 类 | `apps/docs/src/examples/templates` | 17 个可复制通用虚构模板；不包含任何消费产品品牌或业务协议 |

## 2. 架构与依赖边界

- 三个重型能力分别发布为 `@ujnzxw/axiom-charts`、`@ujnzxw/axiom-markdown`、`@ujnzxw/axiom-workbench`，每个包都有根入口、`/react`、`/vue` 与 `/styles.css`。
- 基础 `@ujnzxw/axiom-react` 与 `@ujnzxw/axiom-vue` 没有重新导出上述可选模块。`DataGrid` 与高级表单属于核心控件能力；它们继续通过核心样式分发。
- 图表将共享设计默认值保存为 Token。系列数据、单位、标注、尺度与业务配置保留为图表 props。
- 可选包根入口保存框架无关算法：图表比例尺、Markdown AST、布局序列化、命令注册、通知时间分组、轨迹过滤、Diff 与结构化值格式化。
- 没有新增重型图表、Markdown 或工作台运行时依赖。图标几何以静态数据保存，运行时仅依赖 Axiom 包。
- 本地发布包共 12 个，checksum 校验与许可证声明检查均通过。没有发布 npm、没有部署生产。

## 3. 设计系统文档站

本地文档站现包含：

- 159 项组件/能力目录，新增可视化、内容、工作区、知识、审阅五类筛选。
- 每个新条目都指向真实交互示例，并展示实现包、来源、研究依据、主题、Headless 情况、测试、迁移状态与限制。
- 91 个 Default 语义角色，包括新增图表轴、网格、标签与 Tooltip 语义色；Colors 页继续显示实时 HEX。
- 8 个 Patterns 与 17 个 Templates；新增命令快捷键、通知分拣、成果审阅、工作区布局四个真实模式。
- Theme Playground 可调品牌色、圆角、密度、明暗、动效，并显示新图表如何随作用域主题更新。
- Agent Skill 已加入可选模块入口、模型边界与 Headless 使用规则。

## 4. 统一图标入口与产品迁移

`@ujnzxw/axiom-icons` 从 125 名扩到 **127 名**，加入 `settings-2` 与 `shield-alert`。共享定义规范化为 Lucide 1.81 的可信路径与圆，另行保留一个 14×20 的旧版手机图标几何以满足既有视觉基线。Lucide 的 ISC 与派生 Feather 图标 MIT 许可文本已随包分发。

- **Vue 消费端**：保留产品公开图标名称与适配层，把底层改为 Axiom Vue Icon；`settings` 映射到 `settings-2`，`ticket` 保持 `file-check` 几何；默认 2px 描边与产品尺寸不变，并移除直接 Lucide 依赖。详细名称映射与验证保存在外部迁移报告。
- **React 消费端**：保留 `IconName`、`iconNames`、`data-size` 与 1.5px 描边，产品图标入口改为调用 Axiom React Icon；设计系统与体验原型的直接 Lucide 引用一并移除，产品名称适配继续由消费端持有。详细验证保存在外部迁移报告。
- 两个产品继续保留各自名称适配层。产品品牌图形不进入 Axiom；Axiom 也没有引入产品名称。

## 5. 验证事实

- 全仓 12 个包构建与严格 TypeScript 检查通过。
- 144 项包级契约/交互测试与 7 项仓库策略测试通过；包含 React 38、Vue 39、工作台 29、JSON Render 13、Tokens 6、Markdown 5、图表 4、Audit 4、Registry 3、CLI 2、Icons 1。
- ESLint 0 error、0 warning；文档站 Vite 生产构建和 TypeScript 检查通过；文档源码 Axiom Audit 为 0 error、0 warning、0 suggestion。
- 72 组主题对比度检查通过，最低 `text-muted/canvas` 为 `4.66:1`。
- 真实 Chrome 中检查了 LineChart、DataGrid、Knowledge Workspace 和文档站桌面/390px。390px 下没有横向溢出；DataGrid 实际完成排序与批量选择，控制台没有新错误。
- 隔离消费者构建验证了 Button 不携带图表、Markdown、工作台或 DataGrid；单独导入 Sparkline 小于完整图表入口。
- 本地 12 个 tarball 的 checksum、许可证声明与包内容校验通过。

## 6. 尚需继续的工作

1. 高级条目目前为 beta；需要逐项真实浏览器视觉验收、更多边界状态和产品迁移证据后才能审议 stable。
2. 图表交互增强、完整数学排版与高亮、DataGrid 嵌套表头/树形/编辑能力继续作为后续独立能力，不用不成熟替代品强行迁移现有成熟实现。
3. 高级条目的文档已有实时示例、来源与类型入口，但仍是 partial：需要逐项补齐完整 props/事件 API 表。
4. 消费产品现存的 Element Plus、ECharts、markdown-it、Dockview、react-markdown 依赖按各自迁移报告继续保留，等待行为、视觉和性能等价后再迁移。
