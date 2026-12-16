# Axiom UI 文档索引

> 更新日期：2026-12-16。文档中的“已实现”指当前工作区存在对应源码并通过所述验证；“待验证”不视为完成。

Axiom UI 是独立的 AI-Native Design System，提供 Axiom Default、DeepWork 零 Chroma 灰阶主题与冻结的 Netfree 兼容主题。本目录记录参考项目研究证据、现有资产处置、设计语言、工程边界、迁移状态与后续路线，避免把设计决策散落在聊天记录或单个仓库中。

| 文档 | 回答的问题 |
| --- | --- |
| [参考项目源码研究](research/reference-implementation-research.md) | Tone UI、shadcn/ui、Ant Design 实际怎么实现，哪些采用、改进或放弃 |
| [现有设计资产审计](audit/current-assets.md) | DeepWork 与 Netfree 已有资产哪些保留、提取、重构或清理 |
| [设计语言与 Token 规范](design/design-language.md) | Axiom 的气质、色彩、中文排版、空间、动效与反馈规则 |
| [总体工程架构](architecture/architecture.md) | 包边界、双框架、版本化消费、Agent Skills 与 Generative UI 安全边界 |
| [双产品迁移与验证](reports/migration-and-validation.md) | 哪些已经接入和验证，哪些仍待完成 |
| [DeepWork UI 视觉精修](reports/deepwork-visual-refinement.md) | 首页、侧栏、Composer 的 A/B/C 真实 Electron 对照、量化差异与验证 |
| [本地启动与交付手册](delivery/runbook.md) | 如何启动官网、产品与审计命令，以及回滚方式 |
| [后续演进计划](reports/evolution-roadmap.md) | 下一阶段按什么顺序补齐能力和清理旧实现 |

机器可读资产位于：

- `packages/tokens/tokens.json`：OKLCH Primitive Token 与排版、空间、圆角、阴影、动效、密度定义。
- `packages/tokens/themes.json`：`default`、`deepwork`、`netfree` 三套主题的浅色与深色语义映射。
- `packages/registry/catalog.json`：64 个组件的分类、状态、可访问性约束与反例。
- `skills/axiom-ui/SKILL.md`：面向 Coding Agent 的渐进式入口。
- `releases/checksums.json`：本地版本化 tarball 的 SHA-256 清单。

项目边界与修改规则见根目录 `AGENTS.md`；许可证与第三方参考声明见 `LICENSE`、`THIRD_PARTY_NOTICES.md`。
