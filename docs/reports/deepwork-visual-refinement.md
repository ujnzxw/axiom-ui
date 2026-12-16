# DeepWork UI 视觉精修交付说明

> 日期：2026-12-16。范围：DeepWork 首页、侧边栏、Composer 与 Axiom UI DeepWork Theme。Netfree 未修改。

完整 A/B/C 截图对照见 [deepwork-visual-refinement.html](deepwork-visual-refinement.html)。

## 1. 三版本基线

| 版本 | 代码状态 | 视觉特征 |
| --- | --- | --- |
| A · Axiom 接入前 | Commit `467dbf5` | 单列居中 Logo 与“DeepWork ，认真工作。”；原版 16px 主容器圆角与柔和阴影；发送、焦点、头像与选中强调仍为蓝色 |
| B · Axiom 接入后 | Commit `e2a0083` | 首页为四象限与说明文案的左右分栏；中性语义引用带青绿色相的 `neutral`；圆角收紧为 10px/4px；侧栏长标题硬裁切 |
| C · 本次精修 | DeepWork Commit `f2a2f39`，基于 `e2a0083` | 恢复 A 的安静首页与柔和比例；DeepWork Theme 改为独立零 Chroma Grayscale；侧栏显式省略且操作不再挤压；Composer 改为中性状态与黑底白箭头 |

## 2. 根因定位

1. **首页被宣传化。** `0f02f3f` 将原版 `BrandMark` 换成 `AxiomLanding`，新增四象限、网格、十字线、中央图标、分栏布局和两段说明，并把标题句式扩为左右结构；这些元素没有承载真实操作。
2. **DeepWork Theme 引用了有彩色偏移的公共中性阶。** `deepwork` 主题直接映射到 `neutral` / `neutral-dark`，其 OKLCH Chroma 为 `0.002–0.020`、色相 190/195；因此画布、选中背景、头像与禁用态都带浅青色。
3. **几何参数被 Axiom Default 的比例覆盖。** DeepWork 的 `--radius-sm/md/lg/xl` 从原版 `8/12/16` 的柔和层级改为 `4/6/10/14`，阴影也从纯黑透明变为蓝黑透明，导致 Composer 与浮层整体更硬。
4. **侧栏层级与命中区域冲突。** 项目操作区在布局中永久占宽，隐藏时仍挤压项目名；会话标题外层只有 `overflow: hidden`，内层没有显式 `text-overflow: ellipsis`，长标题在行尾直接切断并紧贴时间。
5. **Composer 默认态装饰偏多。** 模型选择器默认绘制胶囊边框，附件在 Composer 内再次绘制边框，叠加蓝色焦点、青灰强调与较小圆角，弱化了原版的柔和输入区。

## 3. 本次实现

### Axiom UI DeepWork Theme

- 在 `packages/tokens/tokens.json` 新增 `grayscale` 与 `grayscale-dark` 各 12 阶，所有色值均为 `oklch(L 0 0)`。
- `deepwork` 的浅色与深色中性语义全部改用 Grayscale；仅错误、警告、成功、信息和品牌 Logo 保留必要语义色。
- 浅色基础值：背景 `#FFFFFF`、侧栏 `#F8F8F8`、悬浮 `#F0F0F0`、选中 `#E9E9E9`、分隔 `#EEEEEE`、边框 `#E5E5E5`、主文字 `#171717`、次文字 `#606060`、弱文字按侧栏对比度微调为 `#727272`、主操作 `#171717`、Hover `#333333`。
- 深色采用独立纯灰阶：画布 `#121212`、侧栏 `#171717`、表面 `#1B1B1B`、悬浮 `#222222`、选中 `#2A2A2A`、边框 `#333333`、主文字 `#F2F2F2`。
- DeepWork 圆角恢复 `4 / 8 / 12 / 16px` 层级：按钮 8px、Axiom 卡片 12px、宿主主容器与弹窗 16px；阴影统一改为纯黑透明。
- Axiom Default 与 Netfree Theme 未改变。

### 首页

- 删除 `AxiomLanding.tsx` 及其导出，不再保留四象限、网格、连接线、中央图标、宣传说明和分栏样式。
- 恢复 `WorkspacePage` 单列居中布局，仅保留 `BrandMark size=56` 与“DeepWork，认真工作。”。
- 保留 Axiom Toolbar、IconButton 等真实工程整合，不回退组件架构。

### 侧边栏

- 项目操作改为绝对定位悬浮覆盖并仅在悬浮/聚焦/菜单打开时接收指针，项目名不再被隐藏按钮挤压。
- 项目名增加完整 `title`，长名称可查看完整文本。
- 会话标题使用单行显式 `ellipsis`，DOM 中保留完整 `aria-label` 与 `title`，不再靠硬裁切或自动滚动显示。
- 会话行高由 38.4px 收至 36px；非当前项使用次级文字色，当前/悬浮项回到主文字色；时间字号 11px 并保持等宽数字。
- 选中背景统一为 DeepWork Theme 的纯灰 `surface-selected`，去除额外阴影。

### Composer

- 主容器恢复 16px 圆角、纯中性阴影和 760px 原版宽度；焦点改为中性描边与 12% 焦点环。
- 发送按钮启用态为 `#171717` 底、白色箭头，Hover `#333333`；禁用态为浅灰底，深色主题自动反转为浅色按钮、深色箭头。
- 模型选择器默认透明无边框，只在 Hover、Active、Focus 时出现浅灰背景或边框反馈。
- 附件芯片取消嵌套边框，保留必要浅灰底；Placeholder 使用通过对比度检查的 `text-muted`。
- 保留附件选择、权限模式、模型选择、发送/停止、中文输入法、快捷键与授权确认全部既有行为。

## 4. A/B/C 截图

截图目录：`docs/visual-review/deepwork-refinement/{a-before-axiom,b-axiom-current,c-refined}`。

- 每个版本 14 张：首页、空项目、大量会话侧栏、实际会话、输入框及附件、模型管理、设置，各含浅色与深色。
- 环境：真实 Electron 45.6.1 / Chrome 156，macOS，系统缩放 2×；工作区 1180×800，设置窗 880×660。
- 固定夹具：3 个项目、16 个会话、多轮实际对话、1 个目录附件、2 个文件附件、3 个模型、DeepSeek 已配置。
- 关键数值：

| 项目 | A | B | C |
| --- | --- | --- | --- |
| 首页宣传元素 | 无 | 四象限与说明 | 无 |
| 中性色 Chroma | 0 | 0.002–0.020，色相 190/195 | 0 |
| 会话标题 | `clip` | `clip` | `ellipsis`，无重叠 |
| 会话行高 | 38.4px | 38.4px | 36px |
| Composer 圆角 | 16px | 10px | 16px |
| 启用发送按钮 | 蓝色 | 青灰 | 黑色底、白色箭头 |

## 5. 验证结果

- Axiom：`pnpm build`、`pnpm test`、54 组语义对比度与 6 项仓库策略测试通过。
- DeepWork：`pnpm format:check`、`pnpm lint`（退出码 0，保留仓库既有 warning/info）、`pnpm ui:governance`、`pnpm design-system:check`（59 项）、`pnpm desktop:check`（类型检查、38 项测试、覆盖率门禁）、`pnpm desktop:build` 通过。
- Electron 窗口冒烟：`window.mjs` 默认流程与 `--synthetic-provider` 完整流程通过。
- `project-editing.mjs`：前两次在既有 Electron 指针悬停时序处偶发超时，第三次复跑通过；与上一轮已记录的偶发问题一致。

## 6. 待评审与下一步

- 本轮只完成首页、侧边栏、Composer 三个区域；模型管理与设置仅用于验证主题自动继承，不做版式重构。
- 三个区域经视觉确认后，再把同一套纯灰阶、克制阴影、清晰省略和状态反馈推广至记忆系统、工具调用、审批、文件附件、错误反馈、弹窗及浮层。
