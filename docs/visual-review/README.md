# 重构前后视觉对照与评审记录

> 截图日期：2026-12-15。浏览器：本机系统 Chrome，经无头 Playwright 获取真实 Vite 页面。截图只用于本轮设计评审；正式自动化回归以产品仓库的 Playwright/Electron 门禁为准。

## 1. 评审范围与限制

- Netfree 使用 `VITE_DEV_FAKE_SESSION=true` 连接本地 Vite 开发服务，后端 API 不在本次本地环境中。首页推荐可显示；工单页截图展示“加载失败”状态，因此工单截图用于评审页头、指标带、工作台、Alert 与留白，不用于证明真实表格行渲染。
- DeepWork 的重构前后 Electron 截图已归档到 `before/` 与 `after/`，五组真实 Electron 冒烟通过；设置页未单独截取，现有 `ui-capture.mjs` 在后续 Tooltip 断言处停止。
- 截图覆盖：Netfree 390px 手机与 1440px 桌面；DeepWork 1180px 默认与折叠侧栏；Axiom 文档 390px 与 1440px、浅色与深色、三套产品主题。另对文档 5 个路由与 Netfree 4 个关键路由执行 375/390/430/768/1280/1440/1920 共 63 次真实 Chrome 溢出与页面错误检查，结果 0 失败。

## 2. Netfree 师生端：空首页

### 重构前

![Netfree 师生端移动端重构前](before/netfree-chat-home-mobile-light.png)

![Netfree 师生端桌面端重构前](before/netfree-chat-home-desktop-light.png)

观察：原有视觉并不凌乱，但首屏信息量低；桌面 1440px 下大量空白没有承接入口，移动端用四个很小的胶囊承载推荐，问题不明确。

### 重构后

![Netfree 师生端移动端重构后](after/netfree-chat-home-mobile-light.png)

![Netfree 师生端桌面端重构后](after/netfree-chat-home-desktop-light.png)

观察：

- 增加“校园网智能助理”眉题、明确标题与一句价值说明；采用测量轴作为轻量品牌记忆点。
- 真实推荐项升级为两列（移动）/四列（桌面）入口卡片，直接显示名称与真实问题，降低猜测成本。
- 移动端将欢迎内容放在视线上方、输入区固定在底部安全区上方，符合单手操作；桌面保持内容左对齐，避免悬浮在无意义正中。
- Composer 仍复用既有业务逻辑，发送按钮在禁用态保持安静；后续需复测软键盘弹出、输入法组合和安全区。

## 3. Netfree 移动端网络页

### 重构前

![Netfree 移动端网络页重构前](before/netfree-network-mobile-light.png)

### 重构后

![Netfree 移动端网络页重构后](after/netfree-network-mobile-light.png)

观察：全局 Token 与 Axiom 主题已接管背景、品牌蓝、状态标签、按钮、圆角、边框与阴影；页面的业务分区和弱网/缺失数据状态保持不变。当前属于“主题与基础组件接入”，不是完整结构重设计。

## 4. Netfree 运维工单页

### 重构前（本地无后端时的错误状态）

![Netfree 运维工单页重构前错误态](before/netfree-ops-tickets-local.png)

### 重构后（本地无后端时的错误状态）

![Netfree 运维工单页重构后错误态](after/netfree-ops-tickets-local.png)

观察：

- 统计区域由四张带阴影卡片改为一个轻边界、无阴影的指标带，减少装饰性容器。
- 外层 `AppCard` 改为平面 `workbench` 区域，只保留一层主要边界；搜索和筛选通过底部细线分组。
- 加载错误改用 Axiom `Alert` 的 `danger` 语义，明确标题与原因，保留失败可恢复的层级。
- 桌面表格保留 `.desktop-table`，窄屏卡片保留 `.mobile-cards`，因此现有响应策略和测试定位契约不被破坏。
- **待验证**：需要使用 `tests/visual/mock-api.ts` 产出有数据的工单桌面/移动截图，检查指标带边框、表格密度、窄屏 390px 是否溢出，再更新 266 张视觉基线中受影响的条目。

## 5. Axiom UI 文档站

### Overview · 1440px 浅色 · default 主题

![Axiom 文档站 Overview 浅色桌面](after/axiom-overview-light-1440.png)

### Overview · 390px 深色 · default 主题

![Axiom 文档站 Overview 深色移动端](after/axiom-overview-dark-390.png)

### Components · 1440px 深色 · netfree 主题

![Axiom 文档站 Button 详情与 Netfree 深色主题](after/axiom-button-netfree-dark-1440.png)

### Colors · 1440px · deepwork 主题

![Axiom 文档站 Colors 与 DeepWork 主题](after/axiom-colors-deepwork-1440.png)

### AI Native · 1440px 浅色

![Axiom 文档站 AI Native 页面](after/axiom-ai-light-1440.png)

观察：

- 文档以凉爽矿物中性为底、青蓝为唯一行动信号，保留左对齐阅读秩序；测量轴图用于说明“单一 Token 轴连接 React、Vue、Core、Agent”的结构关系。
- 组件详情提供真实可交互示例、390/768/全宽预览、API、状态/可访问性契约与 React/Vue 代码示例。
- 中途视觉评审发现并修正：侧栏分组原先错位、AI 会话卡片被侧栏高度拉伸产生大块空白。最后一次截图显示两个问题已消除；后续样式 Token 化后应再截一轮最终图。
- 文档站在 390px 与 1440px 未出现整页横向溢出；代码块允许局部横向滚动。

## 6. DeepWork 空首页

![DeepWork 重构前](before/deepwork-workspace.png)

![DeepWork 重构后](after/deepwork-workspace-1180.png)

![DeepWork 折叠侧栏重构后](after/deepwork-workspace-collapsed.png)

观察：

- 重构前主体集中在大面积留白的正中央，仅有品牌图标、标题与底部厚重的控件堆叠。
- 重构后左侧“工作原点”坐标示意把项目、授权、工具和成果放回同一条可核对的工作链；右侧说明从一个问题或授权文件开始，底部保留真实 Composer 与模型/项目状态。
- 折叠侧栏后内容区自动获得完整可用宽度，未出现横向溢出；运行时、授权、模型与文件选择逻辑未改写。

## 7. 自动响应式检查

真实 Chrome 对 Axiom 文档站 `overview`、`colors`、`button`、`ai`、`themes` 与 Netfree `/chat/`、`/chat/network`、`/chat/tickets`、`/tickets` 在 375、390、430、768、1280、1440、1920px 共执行 63 次检查：`documentElement` 与 `body` 均无整页横向溢出，无 `pageerror`。Netfree 运维端主题切换实测会同步 `html.dark`、`data-axiom-color-scheme=dark` 与 `--ui-surface-page = --ax-canvas = oklch(0.145 0.012 195)`。

## 8. 尚待补验

- Netfree 需使用 `tests/visual/mock-api.ts` 再产出有数据的工单表格与运维概览截图，人工确认后统一更新现有 266 张视觉基线。
- Netfree 套餐、网络诊断、登录、系统配置、其余观测与账户页面目前继承 Axiom 主题和基础组件，尚未逐页完成结构重排与视觉签字。
- DeepWork 其余设置分类、Provider 管理满数据态与长会话尚未单独截图；输入法、软键盘和真实弱网流式场景需在对应真实环境复验。
