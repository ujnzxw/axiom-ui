# Netfree 视觉恢复交付报告

> 日期：2026-12-16。依据项目负责人正式纠偏：Netfree 采用生产视觉兼容策略，DeepWork 继续中性色优化，Axiom UI 采用显式多主题且不污染宿主。

## 1. 基线信息

| 项目 | 值 |
| --- | --- |
| 迁移前视觉基线 | `9cfbd3cabfed33f41adee6627a3e358cdb8e5ece`（`main`，最后一次正常业务提交） |
| 大规模重构版本 | `74b78261ef69521544c4595dfc86471e049eb838`（`feat/axiom-ui`，Axiom 视觉接入） |
| 保护未提交工作的备份 | 分支 `backup/netfree-demo-20261216`，提交 `016e91f` |
| 精确恢复提交 | `e5f9066`（恢复 `9cfbd3c` 运行时源码，仅保留 Vite 开发免登录演示） |
| 恢复后验证分支 | `feat/axiom-ui` |

恢复前工作区包含免登录演示的 8 个未提交改动；先以独立备份分支保存，再恢复视觉文件并重新合入演示能力。未使用 `git reset --hard`，未回退业务修复。

## 2. 本次视觉变化根因

`74b7826` 在 Netfree 中同时做了四类改变，最终造成原有视觉被系统性覆盖：

1. **全局 reset 污染**：三处入口加载 `@ujnzxw/axiom-css/styles.css`，旧版 Reset 对全局 `*`、`body`、标题和原生控件生效，改变了字体、盒模型、背景与默认节奏。
2. **Default 主题隐式写入 `:root`**：Axiom 语义变量默认绑定在 `:root`，产品若未加载独立主题就会继承 Axiom Default。
3. **变量桥接覆盖原设计 Token**：`axiom-theme.scss` 将 Netfree 的 Indigo、苹果灰、AI Violet、字号、圆角、阴影、控件尺寸和状态色映射为 Axiom 默认值，导致全站颜色与几何同时变化。
4. **基础组件与页面结构改写**：`AppButton`、`AppCard`、`AppStatusTag`、`AppEmpty`、`AppLoading` 改为 Axiom 包装；聊天首页、工单列表、运维头部重新排版，改变了密度、容器层级、按钮/标签形态与局部布局。

对比矩阵显示 B 版本 33/33 个 A/B 页面 × 视口组合均发生像素变化，其中 29/33 为明显布局或形态变化；仅恢复品牌色不能消除问题，因此采用精确恢复原运行实现，并另行修正 Axiom 主题边界。

## 3. 已恢复范围

- 原始视觉资产：`_token-values.scss`、`tokens.scss`、Element Plus 主题和全部 Sass/CSS 规则恢复为 `9cfbd3c`。
- 基础组件：`AppButton`、`AppCard`、`AppStatusTag`、`AppEmpty`、`AppLoading` 及 `AppIconButton` 链路恢复原实现。
- 页面：师生端首页、网络页、工单、套餐/计费、账户、登录；运维端概览、工单、观测、计费、系统用户、系统配置、登录与错误页全部回到原实现。
- 布局：`ChatLayout`、`ChatDrawer`、`AdminLayout`、`SideMenu` 及全部响应式规则不再被 Axiom 改写。
- 依赖：移除了 Netfree 的 Axiom CSS、Icons、Vue 依赖与 `vendor/axiom-ui`；`package-lock.json` 恢复原始锁文件。原迁移成果保留在 Git 历史 `74b7826` 与备份分支，可随时审计。
- 保留能力：免登录演示（`npm run demo`）继续可用；它仅在 Vite 开发模式中提供固定身份与 mock API，生产构建不包含演示身份或 mock 路由。

当前 `git diff 9cfbd3c` 的运行时代码为空，仅剩演示脚本、演示认证分支、mock API 导出、package script、Vite 演示插件、测试与 README 说明。

## 4. Axiom UI 多主题机制调整

- Theme 选择改为显式 `data-axiom-theme`；Axiom Default 不再写入 `:root`。
- CSS Reset 仅作用于 `.ax-root`，不触碰宿主 `body`、标题、表单、Element Plus 或外部节点。
- 构建分别生成 `dist/themes/default.css`、`deepwork.css`、`netfree.css`，可单独消费。
- **Axiom Default**：保留独立青蓝/矿物中性设计，只服务文档与新场景。
- **DeepWork Theme**：移除钴蓝、Violet 与彩色品牌强调，后续改为独立零 Chroma Grayscale（详见 [DeepWork 视觉精修](deepwork-visual-refinement.md)）；颜色只表达语义状态。
- **Netfree Theme**：以 `9cfbd3c` 为唯一事实源，冻结 161 个浅色和 57 个暗色原始兼容 Token，并完整承载字体、字阶、间距、圆角、阴影、控件/图标尺寸、层级与动效。兼容变量名为 `--ax-netfree-*`；当前 Netfree 不自动加载，未来只有在 A/C 像素一致验收通过后才能 opt-in。

## 5. 三版本截图与像素对照

完整可交互 HTML 报告：[netfree-visual-recovery.html](netfree-visual-recovery.html)。

- 统一环境：系统 Chrome、固定时钟 `2026-11-17T10:05:00+08:00`、同一 mock API、浅色主题、`prefers-reduced-motion: reduce`。
- 覆盖：12 类真实页面、33 个页面 × 视口组合，尺寸含 375、390、430、1280、1440、1920px。
- A/C 结果：29/33 像素完全一致；3 对仅有 1–11 个像素、最大通道差不超过 3 的 GPU/亚像素噪声；1 对（1920px 问答观测）静态布局一致，差异局限于底部动态全链路 Trace 图区域。
- A/B 结果：33/33 全部发生像素变化，29/33 为明显变化，证明本次问题不是局部点缀，而是全局 Token、Reset、组件与布局叠加所致。

原始截图位于 `docs/visual-review/netfree-recovery/{baseline,refactored,restored}`；机器可读像素统计由同一 Chrome/Canvas 解码器生成。

## 6. 功能回归与现有视觉门禁

- `vue-tsc --build --force`：通过。
- `npm run lint`、`npm run format:check`、`python3 scripts/file_header.py --check`：通过。
- `npm run check:ui`（Token 基线 0 新增 + 跨页面 UI 契约）：通过。
- `npm run check:contrast`：浅色/深色全部通过。
- `vitest run`：72 个测试文件、406 项全通过（包含原有 403 项与新增 3 项免登录演示测试）。
- `vite build`：通过；生产包中检索 `demo2026`、`demo-admin`、`local-demo-request` 均不存在。
- 免登录演示 `npm run demo`：真实 Chrome 验证运维概览、工单夹具、师生问答流式回答与网络页，无页面异常；流式回答结束后恢复“发送”状态。
- 原有全量 Playwright：276 项通过、26 项失败。失败为 13 类跨浅/深主题成对出现的既有问题，包括测试选择器/几何断言错误、历史截图高度 4px 漂移与清单页面 7% 差异；在纯基线 `9cfbd3c` worktree 上复跑四类代表失败项（设计系统 AI 宽度、业务指标重复文本、运维观测移动快照、套餐变更快照），以完全相同的断言/像素差异复现。因此未将这些既有问题归因于本次恢复，也未擅自更新 266 张历史视觉基线。

## 7. 仍存在的差异

- A/C 非精确项：`ops-login-1440` 1 个像素（最大通道差 1）、`ops-observability-1440` 5 个像素（最大差 1）、`ops-tickets-1920` 11 个像素（最大差 3），为浏览器亚像素/GPU 噪声；`ops-observability-1920` 的 86,617 个差异像素集中在底部 Vue Flow 动态 Trace 图节点的出现时机，静态卡片、图表与布局区域一致。
- 现有视觉快照包含 13 类与 `9cfbd3c` 基线自身也复现的既有偏差；本次坚持恢复优先，不把无关测试修复或历史快照更新混入视觉恢复提交。
- Netfree 运行时代码不再使用 Axiom；Axiom Netfree Theme 仅作为经完整提取的兼容主题存在，未来接入仍需单独评审。

## 8. 本地预览

运行：

```sh
cd ~/Developer/netfree-web
npm run demo
```

- 师生端：`http://127.0.0.1:5199/chat/`
- 运维端：`http://127.0.0.1:5199/overview`
- 设计系统 Gallery：`http://127.0.0.1:5199/design-system/`

演示模式仅用于本地观察，不连接 CAS、真实网关或生产数据。
