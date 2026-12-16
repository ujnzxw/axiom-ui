/**
 * @file generate-capability-matrix.mjs
 * @author zhaoxiaowei
 * @date 2026/12/16
 * @responsibility Generate the complete capability matrix from the machine-readable registry.
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { catalogStats, componentCatalog } from "../packages/registry/dist/index.js";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const cell = (value) => String(value ?? "—").replaceAll("|", "／").replaceAll("\n", " ");
const rows = componentCatalog.map((item) => [
  item.name,
  item.source,
  item.research,
  `\`${item.packageName}\`；\`${item.vuePackageName}\``,
  "支持",
  "支持",
  item.themes.join(" / "),
  item.headless,
  item.status,
  item.docs,
  item.tests.join("；"),
  item.consumerMigration,
  [item.limitations, ...(item.alsoAvailableIn?.length ? [`同时提供：${item.alsoAvailableIn.join("、")}`] : [])].join("；"),
]);

const markdown = `---
type: report
status: generated
updated: 2026-12-16
project: Axiom-UI
---

# Axiom UI 能力矩阵

本文件由 \`pnpm reports:matrix\` 从 \`@ujnzxw/axiom-registry\` 生成。目录共 **${catalogStats.total}** 个逻辑条目。重复名称只保留一个逻辑能力，通过 \`alsoAvailableIn\` 记录可选模块实现，不虚增组件数量。

“支持”表示对应框架存在公开入口和自动化契约验证；它不等于真实浏览器视觉验收或产品完成迁移。成熟度、文档、消费者迁移与已知限制分别记录。

| 能力 | 来源 | 研究依据 | 实现位置 | React | Vue | 主题 | Headless / Primitives | 成熟度 | 文档 | 测试 | 消费者迁移 | 遗留问题 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
${rows.map((row) => `| ${row.map(cell).join(" | ")} |`).join("\n")}

## 状态解释

- \`stable\`：已有跨框架交互验证，并在现有消费产品中经过更高强度使用；本轮新增能力不自动升级。
- \`beta\`：已有公开契约、构建和自动化交互验证，仍等待真实浏览器视觉、边界与产品迁移验证。
- \`partial\` 文档：已有实时示例、来源、契约和类型入口，但尚未逐项写全所有 props 的独立 API 页面。
- \`none\` 迁移：当前没有把该 Axiom 通用能力接入产品页面；这不表示产品缺少该功能。

## 分组统计

${Object.entries(catalogStats.categories).map(([category, count]) => `- ${category}: ${count}`).join("\n")}
`;

const target = join(root, "docs/reports/2026-12-16-capability-matrix.md");
mkdirSync(dirname(target), { recursive: true });
writeFileSync(target, markdown);
console.log(`Wrote ${catalogStats.total} capability rows to ${target}`);
