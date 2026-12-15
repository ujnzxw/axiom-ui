# 产品视觉策略纠偏与验证报告

> 2026-12-16。此前“双产品全面视觉重构”要求已由项目负责人正式纠偏：Netfree 恢复并保持生产视觉；DeepWork 继续中性色优化；Axiom UI 提供显式、品牌隔离的多主题机制。

## 1. 策略结论

| 产品 | 策略 | 当前执行 |
| --- | --- | --- |
| Netfree | 生产视觉兼容 | 运行时精确恢复 `9cfbd3c`，移除 Axiom CSS/组件/依赖；视觉变化须明确授权 |
| DeepWork | 黑白灰重新设计 | Axiom DeepWork Theme 移除钴蓝/Violet；真实 Electron 与门禁通过 |
| Axiom UI | 独立多主题 | Default 仅显式启用；Reset 限定 `.ax-root`；产品主题独立加载，不污染宿主 |

## 2. Axiom UI 验证

- `pnpm format:check`、`pnpm lint`：通过。
- `pnpm build`、`pnpm typecheck`、`pnpm test`：通过；包含 6 项仓库策略测试、24 项包级 node 测试、DTCG、双框架导出与交互测试。
- 54 组主题对比度通过，最低 `text-muted / canvas = 4.66:1`（Netfree light）。
- `pnpm --filter @ujnzxw/axiom-docs typecheck && pnpm docs:build`：通过。
- `pnpm audit:docs`：0 error / 0 warning / 0 suggestion。
- `pnpm pack:local && pnpm check:release`：9 个 tarball 校验通过。

主题机制变化：

- `[data-axiom-theme]` 是唯一入口，Default 不再写入 `:root`；生成独立 `dist/themes/{default,deepwork,netfree}.css`。
- `.ax-root` 范围内的 Reset 不覆盖宿主 `body`/标题/表单/Element Plus。
- Netfree Theme 保留 161 个浅色、57 个暗色原始兼容 Token 和 81 个基础视觉参数；DeepWork Theme 使用纯中性品牌映射；Default 保持独立青蓝设计。

## 3. Netfree 视觉恢复

| 项目 | 结果 |
| --- | --- |
| 基线 / 重构 / 恢复 | `9cfbd3c` / `74b7826` / `e5f9066` |
| 被保护的工作 | 备份分支 `backup/netfree-demo-20261216`，提交 `016e91f` |
| 运行时源码差异 | 与 `9cfbd3c` 相比运行时代码为 0 差异；仅保留本地演示脚本/测试/文档 |
| A/B/C 截图矩阵 | 12 类页面、33 个页面 × 视口，6 档尺寸，共 99 张 |
| A/C 像素 | 29 完全一致；3 亚像素噪声；1 动态 Trace 区域，静态布局一致 |
| 工程门禁 | typecheck、lint、format、文件头、UI Token/契约、对比度、406 单测、生产构建全部通过 |
| 演示安全 | Vite DEV-only；生产构建不含 `demo2026`、`demo-admin`、`local-demo-request` |

原 Axiom 迁移成果保留在提交 `74b7826` 与备份分支；未删除历史，未使用 `git reset --hard`。完整报告见 [Netfree 视觉恢复](netfree-visual-recovery.md) 与 [A/B/C HTML 对照](netfree-visual-recovery.html)。

## 4. DeepWork 中性主题

- `apps/desktop/vendor/axiom-ui` 更新为新的 Axiom CSS tarball；DeepWork Theme 不再含 `brand-cobalt` / `accent-violet`，品牌动作使用中性阶，状态色只用于语义反馈。
- 真实 Electron 截图更新为黑白灰风格，模型未配置提示仍使用必要警告语义色。
- Desktop typecheck、38 项测试与覆盖率门禁、架构 12 项、UI 治理 4 项、格式检查、Desktop 构建通过；五组 Electron 冒烟此前已有通过记录，本次主题包变化后重建与 UI 捕获通过。

## 5. 仍存在的视觉差异与边界

- A/C 的 3 对亚像素差异仅 1–11 个像素（最大通道差 ≤3）；1920px 问答观测的差异集中在动态 Trace 节点区域，静态布局与组件无变化。
- 原有 Playwright 全量：276 通过、26 失败；13 类失败跨浅/深主题成对出现，并在 `9cfbd3c` worktree 上复现相同断言/像素差异（测试选择器、历史快照 4px 高度漂移与既有多页面像素差），不是本次恢复引入，未擅自更新历史基线。
- Netfree 当前不加载 Axiom；Axiom Netfree Theme 是未来可选适配资产，任何启用都需明确授权与像素验收。
- 未执行远程包发布、生产写入或强制推送。
