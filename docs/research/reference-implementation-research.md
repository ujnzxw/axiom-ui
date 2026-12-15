# 参考设计系统源码研究报告

> 核实日期：2026-12-15。结论来自本地真实源码读取。Tone UI 工作区完整，shadcn/ui 与 Ant Design 采用稀疏检出读取主题、Registry 或组件核心路径，因此不对未读取的发布、部署模块下结论。
>
> **2026-12-16 适用边界更新**：源码事实保持有效，但双产品落地策略已纠偏。Tone/Ant 的能力吸收仅用于 Axiom Default、新产品与 DeepWork 中性主题；Netfree 采用生产视觉兼容策略，不以试点新视觉或提高 Axiom 迁移率为目标。

## 1. 研究基线与许可证

| 项目 | 本地基线 | Commit SHA | 许可证 | 证据路径 |
| --- | --- | --- | --- | --- |
| Tone UI / tonenote | `~/Developer/tonenote`，v1.0.0 | `ab53e32b0b7f7c818d05b0ff52fe83e9e0833479` | MIT，Copyright (c) 2026 ToneNote Contributors | `LICENSE:1-20`；`packages/`、`registry/`、`scripts/` |
| shadcn/ui | `/tmp/axiom-research/shadcn-ui`，稀疏检出 `apps/v4/registry` | `c666d3cf934de461faf5ebfb24717cf06ab3bbd5` | MIT，Copyright (c) 2023 shadcn | `LICENSE.md`（由 `git show HEAD:LICENSE.md` 读取）；`apps/v4/registry/` |
| Ant Design | `/tmp/axiom-research/ant-design`，稀疏检出 `components` 与 `scripts` | `d5092225963b905f7fcfff2469b3c50d91fa5636` | MIT，Copyright (c) 2015-present Ant UED | `LICENSE:1-21`；`components/theme/`、`components/table/`、`components/form/` |

三者的 MIT 许可允许在保留版权与许可声明的前提下研究、修改和复用。Axiom UI 没有复制其组件代码或品牌资产；品牌名称、标识、专属色板与视觉风格仍属于各自项目。Axiom UI 的许可与参考声明见根目录 `LICENSE` 和 `THIRD_PARTY_NOTICES.md`。

## 2. 研究方法

1. 以本地源码与 Git Commit SHA 固定研究对象，不使用 README 摘要或搜索片段代替实现证据。
2. 按 Token、主题算法、组件交付、React/Vue 完整度、AI 能力、审计与 Generative UI 七条链路检查真实文件。
3. 对每项能力记录“机制—优点—限制—对 Axiom 的适用性—处置结论”。
4. 区分“采用思想”“改进后实现”“放弃或重做”。可借鉴不代表应复制其包结构、视觉身份或技术依赖。

## 3. Tone UI 深度研究

### 3.1 Token、色板与主题

- **机制**：默认视觉以 Radix Sand 暖中性为主，强调单色墨阶；`packages/tokens/src/schema/palettes.ts:100` 定义画布基调，`packages/tokens/src/schema/{geometry,elevation,glass,validate}.ts` 与 `scripts/build-tokens.ts` 组成约束式 Token 体系。默认 Token 主要输出预计算值与 CSS Variables；`packages/core/src/dtcg.ts:898-1028` 从 CSS Variables 生成 DTCG、Figma Variables、移动端变量等导出。OKLCH 并非默认 Token 的真源，而是 `packages/core/src/theme-engine.ts:12-17,1858-2291` 用于自定义强调色推导、色域映射和对比度修正的计算空间。
- **优点**：Token 有编译期校验；暗色层级、控件尺寸和对比度不变量被写入规则；同一来源能导出 Web 与设计工具产物。
- **限制**：真源是 Hex/预计算 CSS，OKLCH 只服务部分派生路径；大量主题 Token 与品牌规则集中在 `packages/core`，产品复用边界偏重。
- **适用性**：Axiom UI 需要独立品牌、三套产品主题和跨框架统一来源，适合吸收其校验与“中性主导、克制强调”的分配方式。
- **结论**：**改进后采用**。Axiom UI 以 `packages/tokens/tokens.json` 的原生 OKLCH 色阶为唯一真源，`themes.json` 维护语义别名；构建输出 DTCG 兼容 JSON、CSS Variables 与三套主题，并在编译时检查 54 组前景/背景对比度。

### 3.2 几何、CSS 与可访问性

- **机制**：Tone 强调小圆角、发丝边界、仅在真实浮层使用玻璃；`packages/css/src/` 提供语义 HTML 兜底、嵌套卡片自愈、统一 `:focus-visible`、减少动效与打印规则。
- **优点**：组件不依赖页面逐项补视觉基础；可访问性和动效降级有统一样式入口。
- **限制**：大量品牌化禁令与特定视觉方向强耦合；如果照搬规则，会压缩产品主题的独立表达。
- **适用性**：Axiom 需要一套共享 CSS 契约与独立主题映射。
- **结论**：**采用原则**。Axiom `packages/css/src/` 提供 reset、组件、AI 与 utilities 层；只对真实浮层用阴影，统一焦点环、触控尺寸和 `prefers-reduced-motion`，不复制 Tone 的具体禁令。

### 3.3 React、Vue 与组件交付

- **机制**：React 组件主要通过 `registry/systems/brands/tone/modules/ui/` 的 110 个源码组件分发，集中定义在庞大的 `registry/systems/brands/tone/primitives.tsx`；底层依赖 `@base-ui/react` 等。Vue 由 `packages/vue/src/index.ts` 导出约 37 个 SFC，多数实现为共享 `.tone-*` 类与 DOM 契约的薄封装。
- **优点**：源码归消费者所有，便于改样式与组合；常规 DOM 契约在 React 和 Vue 之间易对齐。
- **限制**：React 侧 Registry 与文件体量巨大，不适合作为长期包 API；Vue 没有覆盖复杂 Combobox、Data Table、Command Palette 与全套 AI 行为；两框架成熟度并不对等。
- **适用性**：Axiom UI 必须让 React 与 Vue 都成为可独立安装、构建和验证的一等消费包，同时保留各自原生事件、插槽与生命周期。
- **结论**：**放弃直接复制**，**采用组件分类与源码友好理念**。Axiom 单独构建 `@ujnzxw/axiom-react` 与 `@ujnzxw/axiom-vue`，共享 Token、CSS 类契约、Catalog 与状态定义，但分别使用 React 组件/refs/hooks 与 Vue render functions/slots/emits；根级契约测试校验 64 个 Catalog 条目在两框架均有原生导出。

### 3.4 Agent Skills、Registry 与渐进上下文

- **机制**：`scripts/build-registry.ts:1044` 用 TypeScript AST 从组件定义提取 Props；`scripts/build-progressive-docs.ts` 生成 L0–L2 文档与检索清单；`scripts/skill-cli/entry.ts:2079-2122` 暴露 start、api、recipe、scan、fix、audit、verify、tokens、theme 等命令。Agent 不必一次注入全部规范。
- **优点**：按任务逐层读取，减少上下文浪费；Registry 与文档同源；CLI 具备实际查询与同步入口。
- **限制**：Script 与 Registry 构建链较长；部分同步依赖远程官网与内容哈希，离线主流程不够直接；组件规则数量大，容易让 Agent 只查表不理解状态与约束。
- **适用性**：Axiom 应提供本地优先、可校验、按需加载的 Skill 与机器目录。
- **结论**：**改进后采用**。Axiom 的 `skills/axiom-ui/SKILL.md` 采用 L0–L3 渐进加载，`@ujnzxw/axiom-registry` 导出 `catalog.json`，`@ujnzxw/axiom-cli` 提供本地 `components`、`tokens`、`audit`、`doctor`、`sync`。`sync` 写入带 SHA-256 的 `.axiom/manifest.json`，不要求远端服务。

### 3.5 自动审计与 CLI

- **机制**：`packages/core/src/audit.ts` 定义约 24 条 TONE-001～024 规则，提供源码位置、严重级别与修复建议；但多数复杂语义判断依赖正则、词法与手写提取；CLI 主入口以 list、search、add、pull、init、status、update、skill 等为主，审计规则部分通过同步脚本分发。
- **优点**：规则可解释、能指向源码、能形成质量门禁；设计规则与 CLI 工作流结合。
- **限制**：正则对 TSX/Vue 模板容易误报或漏报；品牌专属规则过强；远程分发削弱离线可复现性。
- **适用性**：Axiom 需要统一规则引擎，区分 Error、Warning、Suggestion，并用真实解析器检查组件源码。
- **结论**：**改进后实现**。Axiom `@ujnzxw/axiom-audit` 使用 TypeScript AST 检查 TS/TSX，使用 PostCSS/SCSS Parser 检查 CSS 与 Vue `<style>`，使用 `@vue/compiler-dom` AST 检查 Vue 模板；支持基线指纹和源码位置，不以正则替代 JSX/模板结构判断。

### 3.6 Generative UI 与 Agent 行为边界

- **机制**：Tone `packages/json-render/src/{spec,registry,renderer,catalog}.ts(x)` 使用 Zod Catalog 白名单、节点上限 500、深度上限 32、RFC 6901 状态引用、RFC 6902 增量 Patch 和风险分级动作。`renderer.tsx:760-800` 对破坏性动作采用未审批即拒绝路径，测试覆盖 XSS、原型污染、环与审批。
- **风险**：`packages/sdk/src/agent.ts:436-438` 的 `createToneAgent` 默认 `requireApprovalForRisks` 为空集合，`syncToWebMCP` 默认暴露动作工具；如果宿主未配置拦截器，破坏性动作存在默认放行风险。`registry/systems/brands/tone/modules/ai.tsx:214-243` 的 `ToneReasoningPanel` 用前端定时器推进“思考秒数”，只能视为视觉计时，不得作为真实运行状态证据。JSON Render 主要提供 React Renderer，Vue 侧不完整。
- **适用性**：Axiom 必须同时服务 DeepWork 与 Netfree，并避免伪造 AI 执行过程。
- **结论**：**采用安全协议思想，拒绝默认放行与伪造进度**。Axiom `@ujnzxw/axiom-json-render` 限制 120 节点、8 层深度、白名单组件和显式注册动作；禁止任意 HTML/JS、远程组件与原型污染键；提供版本协商、React/Vue Renderer 与无效 Patch 不破坏原文档的测试。业务审批由 Host 或业务服务端负责，Action Registry 只分发已注册处理函数。

## 4. shadcn/ui 源码研究

### 4.1 真实机制

- `apps/v4/registry/__index__.tsx` 与 `apps/v4/registry/bases/__index__.tsx` 把组件名称映射到 `type`、`files`、`registryDependencies` 与源码路径；`config.ts` 负责组合基础实现与风格配置。
- `apps/v4/registry/bases.ts` 与 `bases/*/registry.ts` 明确区分 Radix、Base UI、React Aria、UI SDK 等底层；`new-york-v4/ui/*.tsx` 是可直接复制到应用的源码组件。
- 例如 `button.tsx`、`input.tsx`、`dialog.tsx`、`tabs.tsx`、`sidebar.tsx` 均在组件自身组合类名、ARIA、焦点与底层行为库，不把设计封装在不可见运行时里。

### 4.2 优点、局限与处置

- **优点**：源码归消费者所有；Registry 元数据可计算依赖；不同 primitive 基础可配置；AI 与开发者都容易从源码理解组件 API；组件组合自由。
- **局限**：源码复制后升级需要逐项目协调；没有强制统一的三层 Token 真源，主题质量依赖生成配置；不同 base 与 style 增加维护组合；跨框架复用只停留在“思想与元数据”，不是 React/Vue 共用实现。
- **对 Axiom 的适用性**：Axiom 需要“目录可机器读取、组件可组合、源码可追踪”，但还要有版本化包与双框架真实落地。
- **结论**：**采用 Registry 清单思路与组合式 API 风格，不采用纯复制式分发作为主交付**。Axiom 由 Catalog 描述组件语义，由版本化包提供运行时；产品可通过本地 tarball 安装或 `axiom-ui sync` 获取机器目录，避免生产项目与上游失联。

## 5. Ant Design 源码研究

### 5.1 真实机制

- `components/theme/themes/seed.ts` 定义 Seed Token；`default/index.ts`、`dark/index.ts`、`compact/index.ts` 是在种子上的派生算法；`components/theme/themes/shared/genColorMapToken.ts` 生成主色、状态色和中性色 Map Token；`components/theme/util/alias.ts` 把派生结果格式化为组件可用 Alias Token。
- `components/table/InternalTable.tsx` 约 823 行，`components/form/Form.tsx` 约 318 行，体现复杂业务控件对排序/列宽/滚动、表单上下文、校验状态和键盘可达性的重度投入。
- 主题算法可组合（如 `[theme.darkAlgorithm, theme.compactAlgorithm]`），`components/theme/__tests__/token.test.tsx:307` 有对应验证。

### 5.2 优点、局限与处置

- **优点**：Seed → Map → Alias 的分层清晰；暗色与紧凑密度是可组合算法；企业级 Table、Form、Select、DatePicker 覆盖深；类型与兼容演进成熟；复杂业务状态有大量实践。
- **局限**：组件体系与运行时样式算法较重，主题输出偏算法驱动而非简单 DTCG 语义真源；跨框架仅 React 一方；大量内部行为不宜在 Axiom 中重写。
- **对 Axiom 的适用性**：DeepWork 设置/模型管理与 Netfree 运维端需要高密度表格、表单和紧凑密度；Axiom 应吸收层次与密度策略，不复制其全部业务组件实现。
- **结论**：**采用 Seed → Semantic → Component 的分层思想和独立的暗色/紧凑算法，不直接复用组件源码**。Axiom 将 Primitive 置于 `tokens.json`，Semantic 置于 `themes.json`，产品主题只声明映射与密度；复杂日期、分页与浮层可继续使用各产品现有成熟底层，Axiom 负责共享视觉、可访问契约与审计。

## 6. 能力对照矩阵

| 能力 | Tone UI | shadcn/ui | Ant Design | Axiom UI 决策 |
| --- | --- | --- | --- | --- |
| Token 真源 | 预计算 CSS/Hex，部分 OKLCH 派生 | 生成配置与 CSS 变量 | Seed → Map → Alias | OKLCH DTCG 真源 + 语义主题映射 |
| 多主题 | 单品牌可定制 | 配置生成，项目自管 | 算法组合 | 三套版本化主题，共享语义角色 |
| CSS 分发 | 独立 CSS 包 + 兜底规则 | Tailwind 源码分发 | 组件样式算法 | 自包含 `@ujnzxw/axiom-css`，适配器只做变量桥接 |
| React | 110 原子组件，Registry 交付 | 强，源码组合 | 强，企业级 | 原生组件包，专注高频与 AI 组件 |
| Vue | 约 37 个薄封装 | 无同源 Vue 包 | 非本项目重点 | 69 个原生导出，Catalog 项全量对齐 |
| Agent 支持 | 完整但与 Registry 重耦合 | Registry 对生成器友好 | 文档成熟但上下文重 | 渐进 Skill + 本地 Catalog + 校验同步 |
| 质量审计 | 24 条规则，偏正则 | Registry/样式校验 | 组件单测成熟 | TS AST + PostCSS + Vue AST，基线化 |
| Generative UI | React 为主、预算与审批较强 | 非核心 | 非核心 | 双框架受控协议、资源预算、默认拒绝 |
| 主要风险 | Registry 体量、默认审批、伪造计时 | 复制漂移 | 依赖与主题算法重 | 以严格契约测试与真实产品验证约束 |

## 7. 研究结论摘要

1. **采用 Tone UI 的约束意识**：中性色主导、编译期对比度校验、减少动效、渐进 Agent 上下文、白名单 Generative UI。
2. **采用 shadcn/ui 的开放目录意识**：机器可读 Registry、组件组合、源码可理解；通过版本化包与 Catalog 检验弥补复制式升级风险。
3. **采用 Ant Design 的分层与密度意识**：Primitive/Seed、Semantic/Map、Component/Alias 必须分离，暗色与紧凑是独立维度。
4. **不采用的部分**：不沿用任何参考项目的品牌、配色名称与视觉资产；不复制数万行生成源码；不把前端计时器当作执行进度；不把未经批准的破坏性动作默认放行；不将“有 React 实现”宣称为 Vue 已等价覆盖。
5. **Axiom 的独立选择**：原生 OKLCH Token、自包含 CSS、真正可打包的 React/Vue 组件、校验提交的机器目录、AST/Parser 审计，以及“运行时真实状态优先”的 AI Native 契约。
