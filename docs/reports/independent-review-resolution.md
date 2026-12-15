# 独立审查结论与处置记录

> 复审日期：2026-12-15。审查者为独立只读 Reviewer，检查了 Axiom UI、DeepWork 与 Netfree 三个工作区的源码、测试与重构前后截图；未修改文件。首轮结论为无 P0、3 项 P1、6 项 P2。实现者随后逐项处置如下。

| 级别 | 发现 | 处置 | 证据 |
| --- | --- | --- | --- |
| P1 | Netfree `AppCard` 委托 `AxiomCard` 后丢失 `.app-card-body/header/footer`，导致 24 处页面样式失配 | 已改为保留原 slot 包装类，同时附加 Axiom `ax-card` 契约类；不改变 `:deep(.app-card-*)` 调用方 | `src/design-system/components/card/AppCard.vue` |
| P1 | React `Dialog` 带 `open` 属性导致 `showModal()` 永不执行；Vue 仅渲染非模态 `<dialog open>` | React 去掉初始 `open`，挂载时调用 `showModal()`，处理 cancel、关闭与焦点恢复；Vue 同步使用 `showModal`、cancel 与焦点恢复 | `packages/react/src/feedback.tsx`、`packages/vue/src/primitives.ts`、React 交互测试 |
| P1 | React/Vue Drawer、Menu 缺少审查要求的 Escape、焦点陷阱或方向键 | 已补 Drawer 遮罩、初始焦点、Tab 循环、Escape 与焦点恢复；Menu 补 Arrow/Home/End/Escape | `feedback.tsx`、`vue/src/advanced.ts` |
| P1 | Vue `AxiomTabs` 外层与 tablist 同用 `.ax-tabs`，面板横排 | 已移除外层冲突类，SSR 测试确认仅 tablist 消费 `.ax-tabs` | `vue/src/advanced.ts`、`vue/test/parity.test.mjs` |
| P2 | Netfree 危险悬停被映射到品牌色，且 `--ui-primary-5` 未桥接 | 危险悬停改为 danger/accent 语义混色，`--ui-primary-1..12` 全部接入 Axiom 品牌语义 | `src/shared/styles/axiom-theme.scss` |
| P2 | Netfree 干净检出依赖兄弟 Axiom 发布目录 | 已将 CSS、Icons、Vue 三个 0.1.0 tarball 固化到 `vendor/axiom-ui`，锁文件改为仓库内相对路径 | Netfree `package.json`、`package-lock.json`、`vendor/axiom-ui/` |
| P2 | `tokens.json` 字符串色值不满足 DTCG color 结构 | 新增构建产物 `dist/tokens.dtcg.json`：`{colorSpace:"oklch", components:[L,C,H], alpha}`；新增测试验证 264 个颜色，不再把源文件称作 DTCG 成品 | `packages/tokens/scripts/build.mjs`、`packages/tokens/test/dtcg.test.mjs` |
| P2 | Catalog 只有名称与摘要，约 60 项缺少完整 props/schema/手写示例 | **保留为后续工作**。文档站对缺少手写示例的条目不再生成无法编译的伪代码，并明确标注 example pending；完整类型驱动 Manifest 是下一里程碑 | `apps/docs/src/App.tsx`、`docs/reports/evolution-roadmap.md` |
| P2 | Netfree `AppButton` 暂留 `.ep-button` 兼容旧 scoped 规则 | **保留为迁移债务**。现有调用方与契约测试保持稳定，后续单独移除 Element 类与 scoped 覆盖，不能作为完成项 | 本记录与 Roadmap |
| P2 | DeepWork 工作面板按钮动态 label 被静态 `aria-label` 覆盖 | 经复核，该按钮同时暴露 `aria-expanded`，稳定名称“工作面板”配合展开状态符合可访问模式；恢复稳定名称后五组 Electron 冒烟恢复。动态文案仍用于 `title` | `WorkspaceDesktop.tsx`、Workspace Panel 冒烟 |

复审后的自动化结果：Axiom ESLint 0 error、格式检查通过、双框架测试与 DTCG 测试通过、文档站审计 0/0/0；Netfree 403 测试、类型、lint、契约、对比度与构建通过；DeepWork Desktop 38、Design System 59、架构 12、UI 治理 4 与构建通过，五组 Electron 冒烟在无开发服务器争用时分别通过（项目悬停断言出现一次偶发失败，单独重跑通过）。

整体任务仍不能声明最终验收完成：跨产品全路由结构重构、完整 Manifest/示例生成、全量视觉基线与真实后端回归仍待完成。
