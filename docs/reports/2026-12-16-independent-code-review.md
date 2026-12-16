---
type: review
status: resolved
updated: 2026-12-16
project: Axiom-UI
---

# 独立代码审查与整改结论

## 范围

只读复审对象是 2026-12-16 工作区未提交改动，覆盖三个可选模块、核心高级表单与 DataGrid、Headless 入口、Tokens、Registry 与文档站接入。审查先由独立 reviewer 提出 findings，再由实现侧修正并补充自动化回归。审查未修改文件，未接触生产环境。

## 结论

未发现安全边界突破、重型依赖回流核心入口、未净化 HTML 执行或阻断构建的高危问题。初轮提出 **6 项中等风险、2 项低风险与 1 项测试有效性建议**，现已全部修复并加入 React/Vue 对等回归。复审后无未处理 finding。

## Finding 与整改

| 级别 | 初轮问题 | 影响 | 整改与证据 |
| --- | --- | --- | --- |
| 中 | DeliveryReceipt 将所有状态都显示为绿色成功 | 错误、取消或未完成会被误报成功 | React/Vue 按成功、错误、取消、等待与未知状态分别映射图标和 tone，未知状态返回中性信息。新增 error、pending、unknown 三态测试 |
| 中 | 受控 DataGrid 改变每页条数时不通知页码重置 | 外部旧页码可能越界或与服务端不一致 | React/Vue 在受控页码非第一页时同时发出 `onPageChange(1)`，受控分页测试从第 2 页切换条数后回到第 1 页 |
| 中 | 可重排标签遇到禁用相邻项后停止键盘移动 | 后续启用标签无法到达 | React/Vue 在启用索引环中移动并跳过禁用项，新增中间禁用项的方向键测试 |
| 中 | ChartTooltip 未把触发控件与 `role=tooltip` 关联 | 读屏用户无法获知数值与详情 | React/Vue 生成稳定 id，并把 `aria-describedby` 合并到触发元素或可聚焦包装，新增双框架 SSR 关系断言 |
| 中 | 布局规范化允许面板同时 collapsed 与 maximized | 异常 JSON 可恢复为不可见布局 | `normalizeWorkspaceState` 让 maximized 优先并清除 collapsed，增加恢复契约测试 |
| 中 | UploadQueue 在没有回调时仍显示可聚焦但无动作的按钮 | 受控契约与键盘体验不一致 | React/Vue 仅在调用方提供对应事件时显示取消、重试或移除，新增无回调零按钮测试 |
| 低 | ArtifactReview 的 versions 替换后可能没有选中项 | DOM 内容与 `aria-pressed` 不一致 | 活动项改为从有效版本、artifact version 或最后版本派生，React/Vue 在版本替换后仍恰有一个选中态 |
| 低 | DataGrid 的 `aria-rowcount` 未含分组和展开行 | 辅助技术得到错误总行数 | 行数加入分组行与展开详情，实际行索引顺序同步计入两类附加行，React/Vue 对分组与展开均有断言 |
| 测试 | bundle 检查有一条恒真断言 | 给出门禁有效的假象 | 改为断言 Sparkline 产物不包含未使用的 LineChart，保留 Sparkline 显著小于整套图表的实际字节比较 |

## 自动化验证

- 12 个包构建与严格 TypeScript 检查通过。
- 144 项包级契约/交互测试与 7 项仓库策略测试通过。
- ESLint 0 error、0 warning；格式卫生检查通过。
- 文档生产构建、类型检查与源码审计通过。
- 72 组对比度检查通过，最低 `4.66:1`。
- 隔离消费者 bundle 与 12 个本地发布包校验通过。
- 外部策略隔离审计通过。

## 保留的验证缺口

- 指针拖拽取消、面板重排、虚拟滚动与快捷键多数由 jsdom 覆盖，仍需更多真实浏览器交互基线。
- 85 项新增能力的文档为 partial，尚无逐项完整 props 表与全主题、全视口浏览器证据，因此继续保留 beta。
- 图表尚无跨系列十字准星、缩放刷选和大数据降采样。
- DataGrid 尚无嵌套表头、树形数据、可编辑单元格与公式。
- Markdown 的 Math 是安全文本排版，语法高亮为轻量词法。

这些缺口已写入 registry 的限制和完整能力矩阵，不影响本次发现的关闭。
