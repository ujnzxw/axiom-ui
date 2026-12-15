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
- DeepWork：黑白灰中性主题，颜色只表达必要语义；
- Netfree：冻结生产基线的兼容主题，不自动应用到 Netfree。

旧版文档截图目录 `after/docs/` 仍保留为设计迭代记录；正式界面以当前 `apps/docs` 通过 `pnpm docs:dev` 运行结果为准。

## DeepWork 中性主题

DeepWork 继续研发优化，允许布局和交互演进，但视觉坚持黑白灰、精确、克制。最新真实 Electron 截图见 `after/deepwork-workspace-1180.png` 与 `after/deepwork-workspace-collapsed.png`；模型未配置提示保留克制的警告语义色，不再使用钴蓝/Violet 品牌装饰。
