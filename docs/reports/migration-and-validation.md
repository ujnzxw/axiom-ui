# 产品视觉策略纠偏与验证报告

> 2026-12-16。此前“双产品全面视觉重构”要求已由项目负责人正式纠偏：Netfree 恢复并保持生产视觉；DeepWork 继续中性色优化；Axiom UI 提供显式、品牌隔离的多主题机制。

## 1. 策略结论

| 产品 | 策略 | 当前执行 |
| --- | --- | --- |
| Netfree | 生产视觉兼容 | 运行时精确恢复 `9cfbd3c`，移除 Axiom CSS/组件/依赖；视觉变化须明确授权 |
| DeepWork | 零 Chroma 灰阶渐进精修 | 以 `467dbf5` 为产品视觉基准；首页、侧边栏、Composer 完成 A/B/C 精修与真实 Electron 验证 |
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
- Netfree Theme 保留 161 个浅色、57 个暗色原始兼容 Token 和 81 个基础视觉参数；DeepWork Theme 使用独立零 Chroma Grayscale、`4/8/12/16px` 圆角与纯黑透明阴影；Default 保持独立青蓝设计。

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

## 4. DeepWork 视觉精修

- 以 Axiom 接入前提交 `467dbf5` 为视觉基准，修正 `0f02f3f` 引入的宣传化首页与过硬几何，不撤销 Axiom 组件整合。
- 首页删除四象限、网格、十字线、装饰图标、左右分栏和全部说明文案，只保留 Logo 与“DeepWork，认真工作。”。
- `tokens.json` 新增 12 阶 `grayscale` 与 12 阶 `grayscale-dark`，均为 `oklch(L 0 0)`；DeepWork Theme 不再引用带青绿色相的公共 `neutral`。
- Theme foundations 恢复 `8/12/16px` 柔和圆角层级与纯黑透明阴影；Axiom 原生 Card 使用 12px，宿主 Composer 使用 16px。
- 侧边栏项目操作改为悬浮覆盖，不再挤压项目名；会话标题使用显式 `ellipsis`，行高 36px，选中态为纯灰。
- Composer 启用发送为黑底白箭头、Hover `#333333`、禁用浅灰；模型选择器默认无边框，Hover/Focus 才显示反馈；附件取消嵌套边框。
- 新增 42 张真实 Electron 对照截图与报告：[DeepWork UI 视觉精修](deepwork-visual-refinement.md)、[A/B/C HTML 对照](deepwork-visual-refinement.html)。
- 验证：Axiom 构建、54 组对比度、包级测试与策略测试通过；DeepWork 格式、Lint、UI 治理、Design System 59 项、Desktop 类型检查、38 项测试与覆盖率门禁、Desktop 构建、默认与合成 Provider 的 Electron 窗口冒烟通过。项目编辑测试在既有指针悬停偶发后复跑通过。
- 本轮只覆盖首页、侧边栏、Composer 与 DeepWork Theme；模型管理和设置用于验证主题继承，其他页面留待三个核心区域评审通过后继续推广。

## 5. 仍存在的视觉差异与边界

- A/C 的 3 对亚像素差异仅 1–11 个像素（最大通道差 ≤3）；1920px 问答观测的差异集中在动态 Trace 节点区域，静态布局与组件无变化。
- 原有 Playwright 全量：276 通过、26 失败；13 类失败跨浅/深主题成对出现，并在 `9cfbd3c` worktree 上复现相同断言/像素差异（测试选择器、历史快照 4px 高度漂移与既有多页面像素差），不是本次恢复引入，未擅自更新历史基线。
- Netfree 当前不加载 Axiom；Axiom Netfree Theme 是未来可选适配资产，任何启用都需明确授权与像素验收。
- 未执行远程包发布、生产写入或强制推送。
