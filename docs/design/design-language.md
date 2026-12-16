# Axiom UI 设计语言与 Token 规范

> 权威实现：`packages/tokens/tokens.json`、`packages/tokens/themes.json`、`packages/css/src/`。本文件解释决策与使用方式，不另存一套数值。

## 1. 设计哲学

**Design from First Principles. 从第一性原理出发，构建设计秩序。**

Axiom UI 的视觉方向是“经过校准的仪器”：冷静、精确、克制、安静，但不冷淡。它不是装饰性设计系统，优先级固定为：

1. **内容与状态先于容器。** 先用标题、分组、对齐、留白和语义色解释结构，再决定是否需要卡片或阴影。
2. **一个事实源。** 颜色、排版、空间、几何、阴影、动效与密度来自同一 Token 集，再由产品主题选择语义映射。
3. **动作有后果，反馈有层级。** 主操作克制；危险操作明确；持续错误与授权绝不藏在自动消失的 Toast 里。
4. **运行时真实优先。** AI 界面只呈现 Harness 或业务服务端提供的状态、摘要、来源与进度，不补造步骤、不展示隐藏推理、不用定时器模拟进度。
5. **Agent 与人是共同读者。** 规范需要可读、可查、可校验；组件有稳定命名、机器目录、反例与审计规则。

记忆点是一条细的“测量轴”：短水平线、中心点、垂直标注或坐标网格，用于说明位置、进度或层级关系。它不能只是无信息的装饰，也不能替代标题和状态文字。该语言只适用于确实需要表达位置或边界的产品与页面；DeepWork 首页和 Netfree 生产页面不得据此添加网格、十字线或示意图。

## 2. 色彩体系

### 2.1 真源与空间

- Axiom Default 与 DeepWork 的 Primitive 色阶采用 **OKLCH**，定义于 `packages/tokens/tokens.json`。DeepWork 使用独立 `grayscale` / `grayscale-dark` 色阶，所有基础中性色 Chroma 必须为 `0`，不得引用带青绿色相的 Axiom `neutral`。Netfree 是不可改写的生产兼容主题，其颜色直接冻结为基线 Commit `9cfbd3cabfed…` 提取的原始值，不从 Axiom Default 推导。
- `packages/tokens/themes.json` 把语义角色、基础尺寸与产品兼容 Token 分开维护；`packages/tokens/scripts/build.mjs` 生成全量 `dist/tokens.css`、各主题独立 `dist/themes/*.css` 与元数据。
- 构建后运行 `scripts/check-contrast.mjs`，在 3 个主题 × 2 种模式的 54 组前景/背景语义组合上检查 WCAG。最近一次通过结果的最低值为 `text-muted / canvas = 4.66:1`（netfree / light）。Netfree 原始实色与兼容值完整保存在 `--ax-netfree-*` Token 中。
- 浏览器产物使用 CSS Custom Properties；语义变量名是 `--ax-<role>`，Primitive 名为 `--ax-color-<family>-<step>` 或 `--ax-<group>-<key>`。

### 2.2 语义角色

| 组 | 核心变量 | 使用规则 |
| --- | --- | --- |
| Surface | `--ax-canvas`、`--ax-shell`、`--ax-surface`、`--ax-surface-raised`、`--ax-surface-muted`、`--ax-surface-hover`、`--ax-surface-selected` | 先区分页面、导航外壳和内容面；`raised` 仅用于浮层或确实离地的对象；`selected` 表示选择，不等于 hover |
| Text | `--ax-text`、`--ax-text-secondary`、`--ax-text-muted`、`--ax-text-disabled`、`--ax-text-inverse` | 标题/正文/元信息分层；禁用态保持辨认度；不通过极端浅灰制造层级 |
| Action | `--ax-brand-solid`、`--ax-brand-hover`、`--ax-brand-active`、`--ax-brand-text`、`--ax-brand-subtle`、`--ax-focus` | 品牌色只留给主要动作、当前选择和必要强调；大面积背景保持中性；焦点环独立于阴影 |
| Status | `--ax-success`、`--ax-warning`、`--ax-danger`、`--ax-info` 及对应 `-subtle` | 只表达语义，不借状态色做装饰；必须同时提供文字或图标，不能只靠颜色 |
| Structure | `--ax-border-subtle`、`--ax-border`、`--ax-border-strong`、`--ax-overlay`、`--ax-selection` | 优先用弱边界与留白建立分区；遮罩只在需要隔离背景的模态层使用 |

### 2.3 三套产品主题

| 主题 | Primitive 主色 | 辅助强调 | 产品意图 |
| --- | --- | --- | --- |
| `default` / Axiom Default | `brand-axiom`，青蓝信号 | `accent-amber` | 独立品牌，吸收 Tone UI 的克制与层级思想，只用于文档、新产品和通用展示 |
| `deepwork` / DeepWork | 零 Chroma `grayscale` | 零 Chroma 中性阶 | 极简、安静、精确、专注；标题区只保留 Logo 与 Slogan，远离蓝紫渐变、青绿偏移、大面积彩色、玻璃拟态和过重阴影，只保留必要语义色 |
| `netfree` / Netfree | 原始 Radix Indigo `#3e63dd` | 原始 AI Violet `#7c3aed` | **生产视觉兼容主题**：以 `9cfbd3c` 为唯一事实源，完整承载原色系、字体、间距、圆角、阴影、尺寸和响应式行为 |

产品主题只改变语义、基础与兼容 Token，不改变组件 API、状态名、键盘行为或可访问规则。Netfree 的原始品牌红 `#871c21` 只在校徽/品牌标识语境保留，不作为交互主色；这些原始值保存在 `--ax-netfree-*` 兼容层，不要求当前 Netfree 为使用 Axiom 而改变视觉。

### 2.4 浅色、深色与密度

- DOM 必须通过显式 `data-axiom-theme` 选择主题，通过 `data-axiom-color-scheme="light|dark"` 选择明暗。Axiom Default 不再写入 `:root`；全局 reset 限定在 `.ax-root` 内，不覆盖宿主产品的 `body`、字体、标题、表单或 Element Plus。
- 可只加载 `@ujnzxw/axiom-css/themes/<name>.css` 的单主题产物，避免其他产品变量进入构建。DeepWork 由根容器属性选择 `deepwork`；Netfree 当前优先保留原 Sass/CSS Token 实现，Axiom 兼容主题只作为经像素验证后的可选适配层，不在生产页面自动启用。
- 深色模式保持表面层级和语义对比，不把所有颜色简单反相；状态色在深色下使用更亮的对应阶与更暗的 `-subtle` 背景。
- 密度 Token：`compact: 0.86`、`comfortable: 1`、`spacious: 1.18`。运维表格与模型目录可使用紧凑密度；聊天和文档保持舒适密度。

### 2.5 非对称视觉演进策略（2026-12-16 负责人决策）

| 产品 | 策略 | 约束 |
| --- | --- | --- |
| Netfree | **视觉兼容优先** | 生产有真实用户；恢复并保持 `9cfbd3c` 的原始视觉、布局、控件与操作习惯。未获明确授权，不进行大规模视觉风格变更 |
| DeepWork | **中性色渐进精修** | 以 `467dbf5` 的安静首页与柔和比例为视觉基准；先完成首页、侧边栏、Composer，再推广其他页面。坚持零 Chroma 灰阶、内容优先与克制的语义反馈 |
| Axiom Default | **独立设计系统展示** | 用于文档、新产品与通用展示，不默认继承到任何既有产品 |

视觉恢复优先于组件迁移率。某个 Axiom 组件若暂时不能视觉兼容 Netfree，应恢复该产品原有实现，再独立改进 Axiom 适配层。

## 3. 排版系统

### 3.1 字体栈

- Sans：`-apple-system, BlinkMacSystemFont, "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", "Noto Sans CJK SC", "Segoe UI", sans-serif`。
- Mono：`ui-monospace, SFMono-Regular, Menlo, Consolas, "Liberation Mono", monospace`。
- 不依赖任何在线字体服务。中文优先匹配系统苹方/冬青/微软雅黑/思源黑体回退，英文和数字沿用系统 UI 字体。
- 数字密集区域使用 `font-variant-numeric: tabular-nums`；代码、路径、模型 ID、Trace ID 使用等宽栈并允许长 token 断行。

### 3.2 字阶

| Token | 字号 / 行高 | 适用 |
| --- | --- | --- |
| `display` | `3rem / 1.05` | 品牌首页或文档 Hero，一处即可 |
| `page-title` | `2rem / 1.18` | 每个页面唯一的 h1 |
| `section-title` | `1.25rem / 1.3` | 页面主要分区与对话框标题 |
| `body-lg` | `1rem / 1.6` | 长说明、重要结果摘要、移动端输入 |
| `body` | `0.875rem / 1.55` | 默认正文、表格正文、表单值 |
| `label` | `0.8125rem / 1.4` | 字段名、按钮、紧凑动作；默认使用 500 字重 |
| `caption` | `0.75rem / 1.45` | 辅助说明、反馈文本 |
| `metadata` | `0.6875rem / 1.4` | 时间、来源、ID、Token 名 |
| `code` | `0.8125rem / 1.6` | 代码块与行内代码 |

权重以 400 和 500 为主，600 只用于明确标题或必要强调。中文标题避免过大字重和过度字距；英文标题可使用负字距形成紧凑感。正文行长控制在 46–72 个字符，中文长文段落行高约 1.7–1.9。

### 3.3 中英文混排

- 中文与英文/数字之间不加手写空格，依赖字体与布局自然混排；产品文案需要实际截图检查换行和标点悬挂。
- 标题避免把重点词单独换色或斜体；层级依靠字号、行高、位置和留白。
- 时间、数值、状态与单位使用同一基线与数字等宽；单位可降一级字号和颜色。

## 4. 空间、几何与层级

### 4.1 间距

基于 4px 的基础节奏：`0, 4, 8, 12, 16, 20, 24, 32, 40, 48, 64, 80px`，对应 `--ax-space-0/1/2/3/4/5/6/8/10/12/16/20`。

- 控件内部通常 8–12px，卡片内部 16–24px，页面区块 32–48px，Hero 可用 64–80px。
- 4px 仅用于图标与文字紧贴、胶囊内边距等关系；不要用大量微间距拼出随机节奏。
- 页面左对齐。业务页面可使用全宽，但阅读型内容保持 46–52rem 左右的内容栏；文档正文不超过 72 个字符。

### 4.2 圆角

`none 0`、`xs 4px`、`sm 6px`、`md 8px`、`lg 12px`、`xl 16px`、`pill 999px`。

DeepWork Theme 覆盖为 `xs 4px / sm 8px / md 12px / lg 12px / xl 16px`。宿主把既有 `--radius-lg` 映射到 Axiom `xl`，让 Composer、对话框与主容器保留原版 16px 柔和圆角；Axiom 原生 Card 使用 12px，避免过度圆角。

- 行内代码/小标记用 `xs`；标签/紧凑动作 `sm`；按钮、输入框、列表项 `md`；卡片、代码块、浮层 `lg`；对话框 `xl`；头像、圆点、开关等正圆使用 `pill`。
- 不以连续曲率或 `corner-shape` 作为唯一承托；不支持时几何仍完整。
- 避免满屏 16px 以上大圆角、大卡片与大阴影。

### 4.3 边界、阴影与层级

- 边框宽度：thin 1px、medium 1.5px、thick 2px；控件默认 1px，焦点环 2px。
- 阴影分 `xs`、`sm`、`md`、`lg`：`xs` 仅给控件轻微离地；`sm` 给菜单；`md` 给 Popover/Drawer；`lg` 给模态与最高层提示。
- 层级语义：`base 0`、`raised 1`、`sticky 20`、`header 30`、`dropdown 40`、`overlay 50`、`modal 60`、`toast 70`、`tooltip 80`。页面不得自行写随机 z-index。
- 玻璃/背景模糊仅用于顶栏或真实浮层，且必须保持对比与性能；不要把它作为内容背景的装饰。

### 4.4 控件尺寸与图标

- 控件：xs 24px、sm 32px、md 36px、lg 44px；触控环境最小 44px。
- 图标：14/16/18/20/24px，使用同一 24×24 网格、1.75 描边与圆角端点；图标不单独表达危险或状态，除非同时有无障碍名称与文字。

## 5. 动效体系

| Token | 值 | 使用 |
| --- | --- | --- |
| `instant` | 80ms | 即时按压反馈 |
| `fast` | 120ms | hover、按钮、焦点、紧凑状态 |
| `normal` | 180ms | 展开、页内切换、Toast 进入 |
| `slow` | 260ms | 抽屉、对话框、较大布局变化 |
| `slower` | 420ms | 极少数大幅空间过渡，避免常规使用 |
| `ease` | `cubic-bezier(0.2, 0.8, 0.2, 1)` | 默认动效 |
| `spring` | `cubic-bezier(0.16, 1, 0.3, 1)` | 仅拖动/拖拽回位等物理反馈 |

规则：

- 动效必须解释状态变化、空间关系或操作结果；不做装饰性循环。
- `StreamingText` 光标只在真实流打开时显示；Spinner 只在真实加载状态显示。
- 必须支持 `prefers-reduced-motion`；减少动效时动画时长降到近零、迭代一次、滚动改为即时。
- 进入与退出尽量对称；高频 hover 使用最短时长；不要对长列表每项做入场动画。

## 6. 交互反馈体系

| 场景 | 首选反馈 | 持续/关闭方式 | 禁止替代 |
| --- | --- | --- | --- |
| 短成功、可撤销 | Toast + Undo | 足够停留、可手动关闭 | 不以 Toast 承担授权 |
| 表单校验、字段错误 | 控件内联消息 + `aria-describedby` | 持续到修正或再次提交 | 不只把错误放顶部总提示 |
| 页面级持续条件 | Banner | 明确关闭且可再次访问 | 用全局顶栏容纳无关通知 |
| 错误/警告且需处理 | Alert / Result | 保持可见，说明原因、下一步和恢复 | 自动消失后无迹可寻 |
| 重要授权或破坏性动作 | AlertDialog 或 ApprovalRequest | 必须显式批准/拒绝，可记录忙碌态 | 默认自动批准、用倒计时逼选 |
| 补充检查或短编辑 | Drawer / Sheet | 保留主区上下文，支持 Escape 与焦点返回 | 三层抽屉叠加 |
| 复杂独立工作 | 跳转到独立页面 | 保持唯一返回路径和上下文 | 用 Modal 承载长流程 |
| 加载 | Spinner / Skeleton / Progress | 与真实 loading/progress 绑定 | 无数据时永远显示旋转 |
| 无数据 | EmptyState | 解释为什么为空 + 一句下一步 | 仅放空白或装饰插画 |
| 操作中断/异常 | ErrorBoundary / ErrorRecovery | 保留输入，提供重试、填回或降级 | 报错后清空用户内容 |

图标按钮必须有 accessible name；Tooltip 只补充说明或快捷键，不替代名称。快捷键文案必须来自同一命令定义，并按 macOS / Windows 显示 `⌘` / `Ctrl`，不得展示不存在的快捷键。

## 7. AI Native 视觉与语义

- **状态是枚举，不是动画**：`RuntimeState` 覆盖处理、思考、检索知识库、读取/写入记忆、调用工具、执行命令、读取/生成文件、等待授权、等待补充、完成、取消、失败。界面按运行时传入的 state 展示文案与图标，不根据流逝时间推断完成。
- **思考不等于隐藏推理**：`ThinkingIndicator` 只显示状态摘要；若运行时可公开 `reasoning` 摘要，必须标为“模型返回的思考摘要”，不得包装成链式隐藏推理。
- **过程可审计**：`ExecutionTimeline` 只列真实事件；`TaskPlan` 展示真实步骤状态；`TaskProgress` 的进度必须来自宿主；`ContextUsage` / `TokenUsage` 在数据缺失时不显示伪造百分比。
- **授权可读**：`ApprovalRequest` 说明动作、对象、范围与后果；允许/拒绝按钮状态清楚；批准结果由业务端确认，组件不自行推断完成。
- **引用可核对**：`Citation` / `SourceList` 必须有真实标题与定位；没有来源就留空或不显示，不编造引用。
- **成果可预览**：`Artifact` 的状态来自实际文件/对象；预览在安全边界内，不执行模型指定脚本，不加载未授权本地路径。

## 8. 页面组织参考

```text
┌ 测量轴/导航 ┬──────────── 页面标题与动作 ─────────────┐
│ 产品身份    │ 标题（唯一 h1）                 主要动作 │
│ 主导航      │ 说明/上下文（按需，保持短）              │
│ 次级入口    ├──────────┬──────────────────────────────┤
│             │ 筛选/列表 │ 内容、消息、表单或数据区      │
│             │ 或上下文区 │ 唯一滚动责任                 │
│             ├──────────┴──────────────────────────────┤
│ 账户/状态   │ 输入区（仅当页面主要任务是对话/提交）     │
└─────────────┴─────────────────────────────────────────┘
```

- 移动端将导航收进有名称的触发按钮，底部栏/输入区必须为安全区域留白且不遮挡内容。
- 主从页、设置页与编辑页各自只能有一个主滚动责任；宽屏可并列，窄屏退化为单列。
- 页面适配检查至少覆盖 375、390、430、768、1280、1440、1920px 及产品真实最小窗口；表中数据异常、长文本、空态、弱网与失败状态要单独检查。

## 9. 常见反模式

- 用品牌色铺满背景、卡片或整段正文；状态色只应表达状态。
- 每个区域都套 Card + 阴影 + 大圆角，造成层级平扁和视觉噪声。
- 中文正文用 600/700 字重制造层级；用全大写英文做装饰标签；用渐变和玻璃遮盖信息结构。
- 用 `placeholder` 代替字段标签；用 Tooltip 代替图标按钮名称；用颜色单独表示成功/失败。
- 用随机百分比或前端计时器伪造 AI 进度；展示模型隐藏推理；把审批默认设为自动允许。
- 把模型输出交给 `innerHTML`、`v-html` 或任意远程组件；让模型定义动作执行权限。
- 在页面 CSS 中写新 HEX、字号、圆角、阴影或 z-index，绕过 Token 与审计。
