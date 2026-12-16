# Axiom UI 总体架构

> 权威实现：各 `packages/*/src`、`packages/*/package.json`、`scripts/` 与 `tests/policy.test.ts`。本文件解释边界、依赖和跨仓库交付方式。

## 1. 架构目标

- Core 与业务解耦：Axiom UI 不依赖 DeepWork、Netfree、Electron、数据库或远程 UI 服务。
- React 与 Vue 都是一等消费者：共享 Token、CSS 类契约、Catalog、状态与审计规则；各自实现符合框架习惯的原生组件。
- 可重复构建与可回滚：每个包有独立版本、声明、构建产物；消费者使用本地 tarball 或未来私有 Registry，不依赖开发机绝对路径。
- 机器可读：Agent 通过 Catalog、Skill 与 CLI 按需加载，不把全部文档注入上下文。
- AI Native 且安全：展示真实运行时状态；Generative UI 采用白名单、预算、显式动作和宿主授权。

## 2. 依赖方向

```text
                       ┌──────────────────────┐
                       │ axiom-tokens         │
                       │ OKLCH + 语义主题      │
                       └──────────┬───────────┘
                                  │ 构建期/开发期输入
                       ┌──────────▼───────────┐
                       │ axiom-css            │
                       │ 自包含 Token + CSS    │
                       └──────────────────────┘
┌──────────────┐      ┌──────────────┐     ┌────────────────────┐
│ axiom-icons  │◄─────│ axiom-react  │     │ axiom-vue          │
│ 可信 SVG 集合 │◄─────│ React 原生   │     │ Vue 原生           │
└──────────────┘      └──────┬───────┘     └─────────┬──────────┘
                             │                       │
                      ┌──────▼───────────────────────▼───────┐
                      │ axiom-json-render（可选框架适配）      │
                      │ React/Vue Renderer + ActionRegistry  │
                      └──────────────────────────────────────┘

┌────────────────┐   ┌──────────────┐   ┌──────────────────┐
│ axiom-registry │──►│ axiom-cli    │──►│ axiom-audit      │
│ catalog + skill│   │ doctor/audit │   │ TS/PostCSS/Vue   │
└────────────────┘   │ tokens/sync  │   └──────────────────┘
                     └──────────────┘

DeepWork ───────► Axiom React + Axiom CSS + Axiom Icons（零 Chroma Grayscale 主题）
Netfree baseline ─X 不自动继承 Axiom Default / reset / 字体 / 几何
Netfree  ── 可选 opt-in  ──► Axiom Netfree 兼容主题（须像素验证后启用）
                       │
                       ▼
             禁止 Axiom 反向依赖产品
```

`tests/policy.test.ts` 扫描包与文档源码，禁止出现 `@deepwork/*`、`@netfree/*` 或指向两个业务仓库的导入；并验证 64 个 Catalog 条目在 React、Vue 均有对应导出。

## 3. 包职责

| 包 | 责任 | 当前实现要点 |
| --- | --- | --- |
| `@ujnzxw/axiom-tokens` | Primitive、语义与产品主题真源 | Default 使用带色相中性；DeepWork 使用独立 `grayscale` / `grayscale-dark`（所有基础色 Chroma `0`）；Netfree 冻结 `9cfbd3c` 的 161 个浅色/57 个暗色兼容 Token 与完整基础参数；显式 `data-axiom-theme` 选择，构建出全量 CSS、独立 `themes/*.css`、DTCG 与对比度校验 |
| `@ujnzxw/axiom-css` | 框架无关 CSS 契约 | `reset` 仅作用于 `.ax-root`，不触碰宿主 `body`；`components`、`ai`、`utilities` 分层；构建时合并自包含 `dist/index.css` 并复制独立产品主题 |
| `@ujnzxw/axiom-icons` | 统一图标词汇 | 55 个可信图标名，使用 24×24 网格、1.75 描边；React、Vue 与静态 SVG 共用定义；不把模型输入拼成 SVG HTML |
| `@ujnzxw/axiom-react` | React 原生组件 | 使用 React props、refs、state、forwardRef 与原生事件；包括基础、输入、布局、反馈、数据和 AI Native 组件 |
| `@ujnzxw/axiom-vue` | Vue 原生组件 | 使用 Vue `defineComponent`、render functions、slots、props、emits；Catalog 中 64 个组件均有 `Axiom<Name>` 导出，另有卡片子部件等公共导出 |
| `@ujnzxw/axiom-registry` | 机器目录 | TypeScript 源码维护 Catalog，构建产出 `catalog.json`；分类为 foundation、input、layout、navigation、feedback、data、ai，共 64 项 |
| `@ujnzxw/axiom-audit` | 自动设计审计 | TypeScript AST 检查 TS/TSX；PostCSS 与 postcss-scss 解析 CSS/SCSS；`@vue/compiler-dom` 解析 Vue 模板；支持 Error/Warning/Suggestion、位置、证据、建议与基线指纹 |
| `@ujnzxw/axiom-cli` | 本地命令入口 | `audit`、`doctor`、`tokens`、`components`、`sync`；不依赖远程官网才能完成核心检查 |
| `@ujnzxw/axiom-json-render` | 受控 Generative UI | 独立核心协议与 React/Vue Renderer 子路径；白名单组件、Schema 校验、ActionRegistry、流式 Patch、预算与版本协商 |
| `apps/docs` | 真实文档消费者 | 使用 Axiom React 与 CSS 构建；支持主题、明暗、密度、搜索、实时组件示例、Token 复制与响应式预览 |

## 4. 版本化包与跨仓库联调

### 4.1 构建与打包

1. `pnpm build` 递归构建 9 个包。Token 先生成 CSS；CSS 包把 Token 与各层合并为自包含文件；React/Vue 经 TypeScript 严格模式编译；Registry 导出 Catalog 并复制 Skill。
2. `pnpm pack:local` 使用 `pnpm pack` 把每个包打到 `releases/`，并生成 `releases/checksums.json`。包间 `workspace:*` 在打包时转为实际版本，读取关系在打包元数据中明确。
3. `pnpm check:release` 重算 SHA-256 并验证 9 个 tarball，`pnpm check:licenses` 检查所有包 `license: MIT` 与参考项目声明。

### 4.2 产品消费现状

- **DeepWork**：`apps/desktop/package.json` 通过 `file:vendor/axiom-ui/ujnzxw-axiom-{css,icons,react}-0.1.0.tgz` 消费；tarball 复制入产品仓库，生产构建不依赖本机 `axiom-ui` 绝对路径。
- **Netfree**：2026-12-16 起改为严格视觉兼容。当前分支恢复 `9cfbd3c` 的原始样式与组件实现，不再加载 Axiom CSS、Vue 组件或主题桥；原 Axiom 迁移工作保留在 `backup/netfree-demo-20261216` 与历史提交 `74b7826`。Axiom 的 Netfree 主题完整保留在 Token 包中，待未来逐像素验证后才可作为可选适配层接入。
- 版本升级/回滚：构建新的语义版本 tarball 与 checksums → 产品更新依赖并安装 → 运行产品现有门禁与新版本审计。回滚时恢复旧 tarball 和锁文件即可，不需要远端服务。
- 未配置远程 Registry 不影响本地研发；未执行公开 npm 发布或生产部署。

## 5. 双框架边界

### 5.1 共享

- Token：相同 `--ax-*` 变量与主题选择器。
- CSS 类契约：React 与 Vue 输出相同 `.ax-*` 类，视觉由 CSS 包负责。
- 语义：Catalog 中的用途、状态、可访问性与反例；AI RuntimeState 枚举；JSON Render 组件白名单。
- 审计：不按框架降低规则；TSX 与 Vue 模板均需可访问名称和安全渲染。

### 5.2 各自实现

- React：`forwardRef`、原生 React 事件、状态与受控 props、条件渲染、Portal/原生 `<dialog>` 使用依组件而定；交互测试使用 `react-dom/client` + jsdom。
- Vue：`defineComponent` + `h`、slots、emits、`v-model`、属性透传；不将 React Runtime 打入 Vue，也不让 Vue 组件依赖 React。
- 复杂浮层/日期/拖拽在 Axiom 尚未达到行为对等前可保留产品现有底层，由 Token 与包装层统一外观；但不得因此宣称 Axiom 已有等价成熟实现。

## 6. Token 编译与运行时

```text
tokens.json（Primitive/OKLCH/字号/空间/圆角/阴影/动效/密度）
        │
        ▼
scripts/build.mjs + themes.json（语义映射）
        │
        ├── dist/tokens.css（仅 Primitive 在 :root；语义只绑定显式 [data-axiom-theme]）
        ├── dist/themes/{default,deepwork,netfree}.css（产品可单独加载）
        ├── dist/index.js（themeMetadata / schemaVersion）
        └── scripts/check-contrast.mjs（54 组组合校验）
        │
        ▼
axiom-css/dist/index.css（自包含，可被任意 bundler 消费）
        │
        ▼
React / Vue 组件类名 → 产品主题适配层
```

产品边界适配原则：

- DeepWork 将既有 `--canvas`、`--shell`、`--panel`、`--text-*`、`--accent`、`--border-*`、`--shadow-*` 与圆角映射到 Axiom DeepWork Theme，保留旧语义名，并以 `467dbf5` 为产品视觉基准精修首页、侧边栏与 Composer；Netfree 不加载 Axiom。
- Netfree 当前保留原 `--ui-*`、Sass Token、Element Plus 包装与页面实现；Axiom `netfree` 主题保存原值但不自动注入。未来适配必须显式加载单主题 CSS、限定 `.ax-root`，并以 A/C 截图一致为门槛。
- 页面新 CSS 不得继续复制颜色/字号/圆角真值；临时桥接只存在产品边界，不能反向进入 Axiom。

## 7. AI Native 与 Generative UI 安全边界

### 7.1 真实状态投影

- AI 组件只读取宿主传入的 `state`、事件列表、工具名与公开摘要；没有提供数据时显示未提供/不可用，不计算虚构百分比。
- 不在组件内使用定时器推进“思考步骤”；Spinner、Streaming cursor 等仅受真实 `busy/streaming` 布尔状态控制。
- 授权、拒绝、取消、失败与恢复是独立状态；Toast 不承载必须处理的授权。

### 7.2 结构化界面协议

- 版本：当前 `PROTOCOL_VERSION = "axiom-ui/v1"`，`SUPPORTED_VERSIONS` 只包含已支持版本；`negotiateVersion` 遇到未知版本返回 `null`，`validateDocument` 拒绝未知版本。
- 组件：只允许 `Stack`、`Group`、`Text`、`Heading`、`Card`、`Button`、`Input`、`Select`、`Badge`、`Alert`、`Status`、`Metric`、`Table`、`ToolCall`、`ApprovalRequest`、`Artifact`、`Citation`、`Divider` 共 18 类白名单组件。
- 预算：最多 120 节点、8 层深度；超限文档验证失败。
- Props：每个组件有静态允许字段表；不接受任意 HTML、脚本、事件字符串或远程组件。`ActionReference` 只含受限 `action` ID、`params` 与可选 `confirm`。
- 状态绑定：`$bind` 只允许 `^[a-zA-Z][a-zA-Z0-9_.-]{0,79}$` 的只读路径，按自有属性逐段查找；禁止 `__proto__`、`prototype`、`constructor` 键。
- 动作：`ActionRegistry` 必须显式 `register` 后才能 `dispatch`；校验 action ID 字符集；模型只能引用已注册 ID，最终是否执行、是否需审批由业务/Harness 决定。
- 流式：`applyPatch` 支持 setRoot、addNode、updateProps、appendText、removeNode；目标不存在或根节点删除会抛错；每次结果重新验证，错误时保持原文档不变。
- 渲染与 Error Boundary：React Renderer 用白名单 switch 与 Error Boundary，失败显示可恢复 Alert；Vue Renderer 同协议渲染并安全回退未知类型或无效文档。

## 8. Agent Skills、Catalog 与 CLI

- `skills/axiom-ui/SKILL.md` 为 L0 入口：先读产品主题或 `.axiom/manifest.json`，再按需调用 `axiom-ui components <need>`，仅在当前任务需要时读取 `references/{tokens,design,review,migration}.md`。
- `axiom-ui sync --to <project>` 将 `catalog.json` 与 Skill 复制到目标 `.axiom/`，写入 `manifest.json`，包含版本、schema、Catalog SHA-256、组件数与生成时间。
- `axiom-ui audit <paths>` 支持 `--json`、`--baseline <file>`、`--token-prefix`、`--deprecated`，输出文件/行/列、证据、建议与计数。
- `axiom-ui doctor` 检查 Node 版本、Token schema、至少三套主题、Catalog 条目数和审计引擎。

## 9. 质量体系与可观测边界

- 类型：根与每个 TS 包开启 `strict`、`noUncheckedIndexedAccess`、`exactOptionalPropertyTypes`。
- 测试：Token 对比度、CSS 构建一致性、图标词汇安全性、Catalog、React 静态与交互（Tabs 键盘、Composer IME、IconButton 名称）、Vue 静态与 Catalog 全量对齐、JSON Render 安全/预算/Patch、CLI 真实输出与同步、根 Vitest 架构与许可证策略。
- 文档站：Vite 构建 + 无头 Chrome 多视口/主题截图；已检查 1440 与 390 无横向溢出。
- 审计：`axiom-ui audit apps/docs/src` 当前目标为零 Error/Warning/Suggestion；历史产品问题允许带负责人和退出条件的版本化基线，不扩大忽略范围。
- 未验证或环境限制：真实公开 Registry 发布、上游 CI、所有产品路由的最终视觉回归和完整生产数据联调不在离线本地环境中自动成立。
