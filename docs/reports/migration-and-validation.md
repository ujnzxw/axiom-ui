# 双产品迁移矩阵与验证报告

> 状态快照：2026-12-15。本文把“源码已接入”“真实页面已重构”“门禁已通过”“尚未验证”分开记录。当前不能声明整个任务已通过最终验收。

## 1. Axiom UI 独立工程状态

| 项目 | 状态 | 证据 |
| --- | --- | --- |
| 独立仓库 `~/Developer/axiom-ui` | 已建立 | 本地 Git `main` 工作区，根 `package.json`、`pnpm-workspace.yaml`、`AGENTS.md`、`README.md` |
| 参考源码研究 | 已完成首轮 | Tone UI、shadcn/ui、Ant Design 固定 SHA 源码审计，见 [研究报告](../research/reference-implementation-research.md) |
| Token 与三套主题 | 已实现 | `tokens.json`、`themes.json`、`dist/tokens.css`；354 个 primitive 变量；54 组对比度通过，最低 6.31:1 |
| React 组件 | 已实现并构建 | `@ujnzxw/axiom-react` 严格 TypeScript 构建；64 个 Catalog 条目全部导出 |
| Vue 组件 | 已实现并构建 | `@ujnzxw/axiom-vue` 导出 69 个公共组件/子部件；64 个 Catalog 条目全部以 `Axiom<Name>` 对齐 |
| Catalog 与 Skill | 已实现 | `catalog.json`：64 项（15 基础、9 输入、6 布局、5 导航、7 反馈、7 数据、15 AI）；`skills/axiom-ui` 含 4 个渐进引用 |
| 审计与 CLI | 已实现 | TS AST + PostCSS/SCSS + Vue 模板 AST；`audit/doctor/tokens/components/sync`；文档源码审计 0 error / 0 warning / 0 suggestion |
| Generative UI | 已实现核心 | `axiom-json-render`：18 组件白名单、120 节点 / 8 层预算、版本协商、ActionRegistry、不可变 Patch、React/Vue 子路径 |
| 本地文档站 | 已实现并构建 | `apps/docs` 使用 Axiom React/CSS；支持 3 主题、明暗、密度、搜索、交互 Specimen、API、React/Vue 示例、响应式预览 |
| 版本化 tarball | 已生成并校验 | `releases/*.tgz` 共 9 个；`releases/checksums.json` 通过 `pnpm check:release` |

### 1.1 已执行的 Axiom 验证

| 验证 | 结果 | 说明 |
| --- | --- | --- |
| `pnpm build` | 通过 | 9 个包依次构建，包括 Token 生成与对比度校验 |
| `pnpm lint`、`pnpm format:check` | 通过 | ESLint + TypeScript ESLint 0 error；UTF-8、LF、尾随空白与末尾换行检查通过 |
| 包级测试 | 各组通过 | Token 对比度与 DTCG 1 项、CSS 静态构建、图标 1、Registry 1、React 6（含模态 Dialog）、Vue 3、JSON Render 7、审计 3、CLI 2 |
| 根 Vitest 策略测试 | 通过 4 项 | 单向依赖、MIT 声明、OKLCH 与三主题完整性、React/Vue Catalog 全量导出 |
| `pnpm --filter @ujnzxw/axiom-docs typecheck` | 通过 | 严格类型检查 |
| `pnpm --filter @ujnzxw/axiom-docs build` | 通过 | Vite 生产构建；最近一次构建产物约 CSS 97KB、JS 317KB（gzip 100.65KB） |
| `pnpm check:licenses` | 通过 | 9 个包均为 MIT，三项参考研究已声明 |
| `pnpm pack:local`、`pnpm check:release` | 通过 | 9 个 tarball 与 checksum 一致 |
| `axiom-ui audit apps/docs/src` | 通过 | 0 error、0 warning、0 suggestion |
| 文档站截图 | 已完成一轮 | 1440px 浅色、390px 深色、default/deepwork/netfree 以及组件/AI 页面；见 [视觉评审](../visual-review/README.md) |

> 说明：最终回归已按顺序重跑格式、lint、构建、类型检查、全部测试、文档类型与生产构建、文档审计、打包校验和许可证检查；结果均为退出 0。独立审查及逐项处置见 [审查记录](independent-review-resolution.md)。

## 2. Netfree 接入状态

### 2.1 已落入工作区的实现

- `vendor/axiom-ui/` 固化 `@ujnzxw/axiom-{css,icons,vue}` 0.1.0 tarball；`package.json` / `package-lock.json` 用仓库内 `file:vendor/axiom-ui/...` 引用，不依赖兄弟仓库位置或本机绝对路径。
- `src/shared/utils/axiom-theme.ts` 写入 `data-axiom-theme="netfree"`、密度，并用 MutationObserver 同步既有 `html.dark` 到 `data-axiom-color-scheme`。
- 两个入口 `src/apps/chat/mobile/main.ts`、`src/apps/ops/admin/main.ts` 加载自包含 Axiom CSS；`src/shared/styles/axiom-theme.scss` 桥接 `--ui-*` 与 Element Plus `--ep-*` 到 Axiom 语义变量。
- 基础包装层迁移：
  - `AppButton.vue` 内部改为 `AxiomButton`，保留 variant/size/loading/block/nativeType 与现有类名契约。
  - `AppIconButton.vue` 经 AppButton 使用 Axiom。
  - `AppCard.vue` 使用 Axiom 卡片类契约（`ax-card` / `ax-card__*`），保留原 `.app-card-*` 包装类、header/default/footer slots 与 variant，确保既有页面级排版选择器继续生效。
  - `AppStatusTag.vue` 改为 `AxiomBadge`，保留业务状态定义。
  - `AppEmpty.vue` 改为 `AxiomEmptyState`，`AppLoading.vue` 改用 `AxiomSpinner`。
- `AdminLayout.vue` 的运维头部使用 `AxiomBadge` 显示真实语境“内部运维”，移动端隐藏以保持窄屏空间。
- 师生首页重构：`ChatWindow.vue` 空态改为明确标题、导语、真实推荐问题卡片；`styles/index.scss` 与 `desktop.scss` 重排 390px/1440px 布局，Composer 仍保留原提交逻辑。
- 工单列表重构：`views/tickets/List.vue` 把四张阴影统计卡改为无阴影指标带，移除最外层 AppCard 嵌套，搜索工具栏增加分组边界，错误状态改用 `AxiomAlert`，保留 `.desktop-table`、`.mobile-cards` 与路由/业务事件。

### 2.2 Netfree 已执行验证（最终回归）

| 验证 | 结果 | 说明 |
| --- | --- | --- |
| `vue-tsc --build --force` | 通过 | 完成组件包装、Admin 徽标、主题桥与最终样式后类型检查通过 |
| `npm run lint` | 通过 | oxlint + eslint，0 warning 目标 |
| `npm run format:check` | 通过 | 新增 `axiom-theme.ts` 符合格式 |
| `python3 scripts/file_header.py --check` | 通过 | 新文件头完整 |
| `npm run check:ui` | 通过 | Token 基线 0 新增；跨页面 UI 契约通过 |
| `npm run check:contrast` | 通过 | 既有浅/深色对比检查通过；Axiom 主题另有 54 组校验 |
| `vitest run` | 通过 403/403 | 71 个测试文件，无删除测试 |
| `vite build` | 通过 | 4816 modules transformed，产出 dist |
| 真实 Vite 截图 | 已完成一轮 | 首页 390/1440、网络页 390、工单错误态；观察到主题与新首页生效 |

> 以上为 `AdminLayout` 徽标、深色桥选择器与 Gallery 入口完成后的最终串行回归；另执行 63 次 375–1920px 真实 Chrome 响应式检查，0 溢出、0 页面错误。

### 2.3 Netfree 路由迁移矩阵

状态图例：

- **结构已重构**：页面结构在本轮改变并有真实截图检查。
- **已接入**：已消费 Axiom CSS/主题，主要基础控件经 Axiom 包装层；尚未逐页做结构重写。
- **待视觉复验**：源码继承主题，但缺最终截图与基线更新。

| 入口 | 路由 / 功能族 | 设计 | 实施 | 验证 / 遗留 |
| --- | --- | --- | --- | --- |
| chat | `/`、`/home`、`/home/*`：智能问答首页 | 新方向：测量轴 + 明确标题 + 真实推荐卡 | 结构已重构 | 390/1440 截图已看；需软键盘/输入法/流式终验与快照更新 |
| chat | `/network`：套餐、设备与快捷服务 | 中性层级、品牌色克制 | 已接入 | 390 截图已看，无结构重写 |
| chat | `/network/diagnosis`：网络诊断 | Token 与状态语义 | 已接入 | 待 390/768 与诊断全流程截图 |
| chat | `/network/billing/{pay,payment-bridge,first-package,change-package,result}` | 支付/套餐统一品牌与状态 | 已接入 | 业务代码未改；支付确认、取消、结果态待视觉与回归复验 |
| chat | `/tickets`、`/tickets/new`、`/tickets/:ticketNo` | 工单业务语义保留 | 已接入 | 列表/建单/详情待逐页结构评审与移动截图 |
| chat | `/me`、`/me/agent-usage`、`/me/campus-network-usage` | 仪表、用量与账户层级 | 已接入 | 待图表、数字等宽、长文本与深色验证 |
| chat | `/login`、`/auth/callback`、`/error/404`、未知路由 | 登录与错误状态统一 | 已接入 | 不改 CAS；待移动与桌面截图 |
| ops | `/`、`/admin`、`/login` | 运维认证入口 | 已接入 | 不改权限/CAS；待登录错误与移动布局复验 |
| ops | `/overview` | 运行概览信息层级 | 已接入 | 假会话角色无 overview 菜单，未得到有效首页截图；需 mock/管理员角色验证 |
| ops | `/observability`、`/observability/{chat,logs,recommendations,model,data-sources,network-diagnostics}` | 观测指标、筛选、表格、Trace | 已接入 | 仍有卡中卡与旧筛选结构；需按运维场景重构并测大表/深色 |
| ops | `/analytics`、`/analytics/pages` | 分析数据 | 已接入 | 待真实图表与移动复验 |
| ops | `/tickets`、`/tickets/:ticketNo` | 工单列表与主从详情 | 列表结构已重构；详情已接入 | 错误态截图已看；需 mock 正常数据、390 卡片、1440 表格与详情验证 |
| ops | `/billing`、`/billing/{overview,orders,orders/:orderNo,reconciliation,reconciliation/:caseNo,plans,runtime}` | 计费高密度表格与配置 | 已接入 | 业务不变；待表单、金额对齐、空态/错误态验证 |
| ops | `/system/users`、`/system/config`、`/system/data-sources` | 系统配置表单 | 已接入 | 待表单标签/校验、长内容和窄屏复验 |
| ops | `/about`、`/403`、`/404`、`/dashboard` 重定向、未知路由 | 辅助与错误页 | 已接入 | 待主题与移动截图 |
| 全局 | ChatLayout / AdminLayout / SideMenu / 设计系统 Gallery | 唯一外壳与导航责任 | 部分：Admin 徽标与基础包装接入；布局合并未完成 | 待移除重复布局、Gallery 展示 Axiom 组件与最终回归 |

## 3. DeepWork 接入状态

以下基于 `feat/axiom-ui` 工作区最终落盘改动；DeepWork 集成任务已完成本地验证，未提交或推送。

| 项目 | 当前状态 | 证据 / 遗留 |
| --- | --- | --- |
| 版本化消费 | 工作区已实现 | `apps/desktop/vendor/axiom-ui/` 保存 3 个 tarball；`apps/desktop/package.json` 用 `file:vendor/...` 引用 CSS、Icons、React |
| 主题加载与根属性 | 工作区已实现 | `WorkspaceApp.tsx`、`SettingsApp.tsx` 加载 Axiom CSS；`DesignSystemProvider` 输出 `data-axiom-theme="deepwork"`、`data-axiom-color-scheme`、密度 `compact` |
| 全页面 Token 桥 | 已实现并验证 | `shell.css` 映射 `--ax-*`；UI 治理、架构与真实 Electron 冒烟通过 |
| 空首页 / 顶栏 | 已重构并验证 | 新增 `AxiomLanding.tsx`，`WorkspaceDesktop.tsx` 接入真实产品上下文；真实 Electron 前后截图已归档 |
| 模型管理 | 已增强并验证 | `ModelManagement.tsx` 增加由真实 catalog/provider 计算的概览，按钮使用 Axiom React；桌面测试与图像证明编译和行为未退化，满数据态单独视觉截图待补 |
| 工作区设置其余标签 | 主题继承，尚未逐页结构重构 | Provider 管理、模型使用、通用与快捷键通过桥接使用 Axiom Token；待视觉复验 |
| 记忆中心、Workspace Panel、项目面板、Trace/审批 | 主题继承，结构未替换 | 业务组件与真实事件投影保留；尚未用 Axiom AI 组件替换结构，待长内容/深色/最小窗口截图 |
| 安全与主进程 | 未改动安全边界 | 变更集中于 Renderer 与设计系统；Desktop typecheck/test、Design System、架构、UI 治理、构建与五组 Electron 冒烟通过 |

### 3.1 DeepWork 已执行验证

- `pnpm --filter @deepwork/desktop typecheck`、Desktop 38 项测试与覆盖率门禁通过。
- `pnpm design-system:check` 的 59 项组件测试、Gallery 检查、`pnpm check:architecture` 12 项和 `pnpm ui:governance` 4 项通过。
- `pnpm format:check`、变更文件 Biome lint、`pnpm desktop:build` 与五组真实 Electron 冒烟通过。仓库全量 `pnpm lint` 仍有 `app-server` 既有诊断，未算作本轮通过。
- 视觉证据：默认窗与折叠侧栏的真实 Electron 截图；模型管理满数据态、其他设置分类单独截图待补。

## 4. 视觉与基线状态

- 已收集 Netfree 重构前后真实截图、Axiom 文档多主题/多视口截图与 DeepWork 重构前后 Electron 截图，详见 [视觉评审](../visual-review/README.md)。
- Netfree 仓库原有 266 张视觉基线尚未更新。由于全局 Token、按钮/卡片/状态等包装已改变所有页面截图，最终应先用 `mock-api.ts` 复核代表性页面，再统一生成并人工检查差异；不能直接盲目 `--update-snapshots`。
- 组件级视觉、最窄/最宽尺寸、运行中/完成/失败/取消/离线状态与可访问性键盘走查仍未完整签字。

## 5. 最终验收判断

**当前不能声明整体任务完成。**

已经成立的部分：Axiom 独立工程、Token 与三套主题、双框架组件、Catalog/Skill/Audit/CLI、受控 Generative UI、文档站、本地版本化产物；Netfree 已完成主题与基础组件接入以及首页/工单列表的首轮结构重构，最终工程门禁通过；DeepWork 已完成主题桥、空首页/顶栏、模型管理概览的实际接入，工程、真实 Electron 截图与五组冒烟通过。

尚未完成或未验证的部分：

1. Netfree 全部路由结构重设计与 266 张视觉基线审阅更新；DeepWork 其余设置分类、模型满数据态与长会话单独回归。
2. 双产品在真实后端/完整桌面与移动软键盘、输入法、弱网流式场景下的端到端体验回归。
3. 独立于实现者的代码审查与视觉审查正式复签。
4. 旧实现清理：Netfree 旧 Sass 色板/包装样式、DeepWork 旧色板与重复基础样式的删除必须在全部消费者迁移并验证后进行。
5. 未执行任何远程 npm 发布、公开仓库创建、生产部署或生产数据操作。
