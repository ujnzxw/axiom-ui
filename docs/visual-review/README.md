# 视觉评审与 Netfree 恢复对照

> 2026-12-16 项目负责人纠偏后的权威视觉评审入口。旧版“双产品统一改版”评审已撤销。

## Netfree A/B/C 三版本对照

完整对照页：[三版本截图 HTML 报告](../reports/netfree-visual-recovery.html)；文字结论见 [视觉恢复交付报告](../reports/netfree-visual-recovery.md)。

| 版本 | Commit | 含义 |
| --- | --- | --- |
| A · Baseline | `9cfbd3cabfed33f41adee6627a3e358cdb8e5ece` | Axiom 接入前的生产视觉基线 |
| B · Refactored | `74b78261ef69521544c4595dfc86471e049eb838` | 本次被纠偏的大规模 Axiom 视觉重构 |
| C · Restored | `e5f9066` | 精确恢复原运行时视觉，仅保留 Vite 开发免登录演示 |

截图位于 `netfree-recovery/{baseline,refactored,restored}`，共 33 个页面 × 视口组合 × 3 版本。统一使用同一 Chrome、固定时钟、同一 mock API、浅色主题和 reduced-motion。

- A/C：29/33 逐像素完全一致；3 对为 1–11 个像素的亚像素/GPU 噪声；1 对差异集中在动态 Trace 图节点区域，静态布局一致。
- A/B：33/33 均有像素变化，29/33 为明显变化，证明原迁移同时改变了全局 Token、Reset、基础组件与页面布局。
- 现有全量 Playwright：276 通过、26 失败；失败项在原始 `9cfbd3c` worktree 上复现相同断言/像素差异，属于既有测试或历史快照偏差，未盲目更新基线。

## Axiom 文档站

文档站使用 Axiom Default，仅用于 Axiom 自身展示与新产品。Three themes 视图用于展示：

- Axiom Default：独立青蓝/矿物中性；
- DeepWork：零 Chroma Grayscale 中性主题，颜色只表达必要语义；
- Netfree：冻结生产基线的兼容主题，不自动应用到 Netfree。

旧版文档截图目录 `after/docs/` 仍保留为设计迭代记录；正式界面以当前 `apps/docs` 通过 `pnpm docs:dev` 运行结果为准。

## DeepWork 视觉精修

完整对照页：[DeepWork A/B/C 视觉精修 HTML](../reports/deepwork-visual-refinement.html)；文字结论见 [交付说明](../reports/deepwork-visual-refinement.md)。

| 版本 | Commit | 含义 |
| --- | --- | --- |
| A · Before Axiom | `467dbf5` | Axiom 接入前的实际产品，恢复首页与柔和几何的视觉基准 |
| B · Current Axiom | `e2a0083` | 被纠偏的接入版本：宣传化首页、青绿灰偏移、紧圆角与硬裁切标题 |
| C · Refined | `f2a2f39` | 首页、侧边栏、Composer 精修；DeepWork Theme 独立零 Chroma Grayscale |

截图位于 `deepwork-refinement/{a-before-axiom,b-axiom-current,c-refined}`，每个版本 14 张（7 类状态 × 浅/深主题），共 42 张。统一为真实 Electron 45.6.1 / Chrome 156、macOS 2× 缩放、固定项目和会话夹具，不含真实模型凭据。

- A/B/C 的首页结构、侧栏标题、Composer 圆角、按钮与中性色原始计算样式见各目录 `metrics.json`。
- C 的 24 个 Grayscale 基础色阶全部为 Chroma `0`；只有品牌 Logo 与真实状态保留语义色。
- 本次只交付首页、侧边栏、Composer；模型管理与设置截图用于核对主题继承，不构成本轮页面重设计范围。
