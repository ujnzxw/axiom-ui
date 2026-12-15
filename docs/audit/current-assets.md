# DeepWork 与 Netfree 现有设计资产审计

> 核实日期：2026-12-15。审计对象为 `~/Developer/deepwork-harness` 与 `~/Developer/netfree-web` 的 `feat/axiom-ui` 分支起点。本文记录审计及处置结论；迁移后的验证状态见 [双产品迁移与验证](../reports/migration-and-validation.md)。
>
> **2026-12-16 策略更正**：项目负责人已撤销“双产品统一大规模改版”。本文关于 Netfree 视觉缺陷的观察和历史资产分类保留为研究证据，但其中“重新设计/迁移 Netfree 页面”的建议不再执行。Netfree 以 `9cfbd3c` 为生产视觉兼容基线，任何视觉变化须另行明确授权；当前结论以 [Netfree 视觉恢复报告](../reports/netfree-visual-recovery.md) 为准。

## 1. 审计范围与证据

### 1.1 代码资产

| 项目 | 实际资产 | 规模与证据 |
| --- | --- | --- |
| DeepWork | React 统一设计系统 | `packages/design-system/src/` 共 22 个核心文件，含 `styles.css`、`styles/pages.css`、11 个组件模块、布局、Patterns 与 8 类 Templates |
| DeepWork | 真实桌面应用 | `apps/desktop/src/renderer/` 含会话、设置、记忆、项目、工作面板、终端与模型管理模块 |
| DeepWork | 质量门禁 | `pnpm quality:fast`、`pnpm ui:governance`、`pnpm design-system:check`、`pnpm desktop:check`；治理脚本用 TypeScript AST 检查颜色、字号、圆角、阴影、层级、原生控件覆盖与可访问名 |
| Netfree | Vue 设计系统 | `src/design-system/` 含 46 个组件文件，另有布局、图表与入口；覆盖按钮、卡片、状态、AI 过程、业务状态、图表与三套布局 |
| Netfree | 业务页面 | `src/` 初始 164 个 Vue、128 个 TS、9 个 SCSS；chat 路由声明 20 条、ops 路由声明 31 条 |
| Netfree | 样式与 Token | `src/shared/styles/_token-values.scss` 静态 HEX 真源；`tokens.scss` 输出约 232 个语义变量；`uno.config.ts` 只提供短类和 UnoCSS 预设 |
| Netfree | 自动化检查 | `scripts/check-ui-tokens.mjs`、`scripts/check-ui-contracts.mjs`、`scripts/check-contrast.mjs`、`scripts/ui-style-baseline.json`；真实视觉基线 266 张 PNG |

### 1.2 视觉与交互观察

初始真实页面与既有快照共同显示以下问题：

1. **Netfree 师生桌面首页空间利用弱**：1440px 下主体是居中问候、小胶囊推荐和悬浮输入框，大面积空白没有承载信息；移动端同样只有欢迎语与一行小胶囊，缺少清晰的页面起点与信息层级。
2. **Netfree 移动端网络页安全但单调**：服务入口、账户、设备与工单均为独立白色卡片，边框、浅蓝状态块和图标色块并存，层级主要靠容器而非排版。
3. **Netfree 运维工单页卡片嵌套明显**：搜索、高级筛选、错误文字、表格和分页都包在一张大白色卡片中；统计卡重复阴影与圆角，错误提示只是红色文字，与完成、授权等重要反馈不在同一层级。
4. **DeepWork 空首页重心偏下**：品牌标记和大标题居中，顶部主体留白过大；模型未配置提示、项目选择器和高体量 Composer 堆在底部，视觉重量与任务焦点不匹配。
5. **DeepWork 设置与模型管理层级偏松**：已有分类侧栏是正确方向，但模型目录、Provider 管理、模型使用三个标签缺少统一的状态总览；模型卡与配置动作在视觉上较平均，不易先扫描“已验证可用/已配置”等关键事实。
6. **Token 来源不统一**：DeepWork 在 `styles.css` 中维护完整 HEX 色板；Netfree 在 `_token-values.scss` 维护静态色值；两者虽各有语义变量，但无法证明颜色、圆角、状态与动效来自同一事实源。
7. **组件入口存在双轨**：Netfree `AppButton` 仍包裹 Element Plus 按钮；页面同时直接使用大量 `el-input`、`el-select`、`el-dialog`、`el-table`。DeepWork `Button` 等基础组件是自研原生实现，尚未消费跨产品组件库。
8. **布局定义重复**：Netfree 设计系统已有 Student、Operations、Monitoring 布局，但真实入口仍由 `ChatLayout`、`AdminLayout` 与 `SideMenu` 各自实现导航和响应式外壳。
9. **已有能力不能被重构抹掉**：Netfree 的 CAS、权限菜单、支付确认、工单状态、SSE、UI Block 白名单与埋点，以及 DeepWork 的 Electron 安全边界、IPC、审批、执行轨迹和 KeyVault，都是业务契约而非旧样式债务。

> 视觉评审工作副本：Netfree 重构前截图保存在 `/tmp/axiom-before/netfree/`；重构后截图在 `/tmp/axiom-after/netfree/` 与 `/tmp/axiom-after/docs/`。这些是过程证据，正式 CI 可复现基线仍以仓库内脚本和测试为准。

## 2. Netfree 设计资产审计

### 2.1 保留价值高的资产

- 业务状态语义：`src/design-system/components/business/business-status-map.ts`、`src/design-system/components/status/status-map.ts`、`src/design-system/components/ai/ai-status-map.ts`。
- 受控 Generative UI：`src/apps/chat/mobile/ui-block/{registry,schema,normalize,types}.ts` 与 `UIBlockRenderer.vue`，按 `type + version` 查表，限制允许动作并对失败块降级。
- 跨入口 UI 契约：`scripts/check-ui-contracts.mjs` 检查图标按钮名称、语义按钮、AutoRefreshBar 排序、工单完成/处理中语义和共享口径组件。
- 可访问性与遥测：`LayoutSkipLink`、推荐曝光、页面埋点、trace ID 关联与支付/工单业务事件。
- 复杂底层能力：Element Plus DatePicker、Select、Dialog、Table 的业务参数与可访问属性可继续作为底层，由 Axiom 视觉契约包裹或映射。

### 2.2 主要复用入口

`AppButton.vue` 被 59 个 Vue 文件使用，`AppCard.vue` 34 个，`AppStatusTag.vue` 47 个。替换这些包装层的内部实现，可在保留既有 props/events 的情况下让绝大多数页面立即消费 Axiom 的按钮、卡片、状态与主题。随后再按真实路由逐页调整信息架构，而不是一次性机械替换全部 Element 组件。

## 3. DeepWork 设计资产审计

### 3.1 应保留的稳定契约

- Electron 主进程、Preload、`window.deepwork` IPC 边界、KeyVault 与本机最小窗口尺寸；任何 UI 重构不得把 Node 权限或模型凭据带入 Renderer。
- 会话、模型、项目、审批、执行轨迹与记忆的真实数据来源；AI 过程组件只能展示运行时提供的事件与摘要。
- 成熟复杂交互：Dockview 工作面板、TerminalView、Dialog、Tooltip、Popover、上下文菜单与 Markdown 渲染。
- 现有治理：`scripts/check-ui-governance.mjs` 的 AST 规则、`packages/design-system` 测试、Desktop 单元/冒烟与架构依赖检查。

### 3.2 优先重构区域

1. **全局主题与基础组件**：由 Axiom Token 和 `deepwork` 主题驱动颜色、边框、阴影、圆角、状态与动效，保留 `.deepwork-root[data-theme]` 作用域以兼容现有组件。
2. **空首页与工作区壳**：保留会话状态和 Composer 契约，重排欢迎区、真实上下文区与输入区，增强桌面软件质感而不制造不存在的进度或状态。
3. **设置与模型管理**：保留分类导航、验证、启停、默认模型和降级链行为，增加真实统计概览与更清晰的扫描顺序。
4. **其余页面**：通过统一主题与基础组件自然迁移；对工作面板、记忆中心、项目管理和异常状态继续做真实截图回归，不把“共享变量已切换”误报为每一页都已完成结构重写。

## 4. 资产处置矩阵

| 类别 | 处置 | DeepWork | Netfree |
| --- | --- | --- | --- |
| A | 直接保留并提取 | Electron 安全边界、IPC、KeyVault、审批/执行真实事件、Dockview、代码块与 Markdown | 校徽与品牌身份、CAS/权限/API/SSE、工单/支付业务状态、UI Block 白名单、埋点、共享字段口径 |
| B | 优化后提取 | `.deepwork-root` 语义名、页面模板、基础控件；映射到 Axiom Token 与 React 组件 | `--ui-*` 语义变量、AppButton/AppIconButton/AppCard/AppStatusTag/AppEmpty/AppLoading；映射到 Axiom 主题与 Vue 组件 |
| C | 重新设计并实现 | 空首页、顶栏密度、模型管理概览与设置布局；继续覆盖工作面板和记忆中心 | 助手空态与移动底部输入、工单工作台、运行概览、观测中心筛选与状态区、重复登录界面 |
| D | 保留在原业务项目 | Desktop API、项目/会话/模型状态、文件授权、审批决策、错误恢复 | 校园网业务动作、套餐与缴费确认、工单流转、路由守卫、离线/弱网逻辑 |
| E | 合并重复实现 | 统一由 Axiom React 提供基础控件与 AI 状态组件；DeepWork 只保留产品适配和业务模式 | 合并重复布局与按钮入口；业务包装层委托 Axiom Vue，不再各自重写焦点与语义 |
| F | 迁移完成后删除 | 先删除被 Axiom 替代的本地色板与重复基础样式，再评估旧包装组件 | 先删除旧 Sass 色板真源、已迁移包装的 Element 视觉覆盖；路由与测试全部通过后再清理旧布局 |
| G | 暂缓并说明原因 | 复杂 Dockview/终端/Dialog 保持稳定实现；待 Axiom 提供行为对等与充分回归后再替换 | DatePicker、复杂 Table/Select 的 Element 内部逻辑暂保留；Axiom 补齐日期、组合框与数据表行为后再迁移 |

## 5. 审计结论

- 两个产品都已有成熟业务设计与工程质量门禁，不能以“重写全部 UI”为由删除业务状态或测试。
- Axiom 迁移应沿“共享 Token 与主题桥 → 基础组件委托 → 真实高频页面结构重构 → 其余路由迁移与清理”的顺序推进。
- 验收必须同时看三件事：页面确实使用 Axiom 产物；既有业务与安全契约未退化；真实浏览器/Electron 截图与自动化门禁通过。
