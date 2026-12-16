/** @file export.mjs @author zhaoxiaowei @date 2026/12/15 */
import { cpSync, readFileSync, writeFileSync } from "node:fs";
import { componentCatalog, catalogStats } from "../dist/index.js";
writeFileSync(new URL("../catalog.json", import.meta.url), JSON.stringify({ version: JSON.parse(readFileSync(new URL("../package.json", import.meta.url), "utf8")).version, stats: catalogStats, components: componentCatalog }, null, 2) + "\n");
cpSync(new URL("../../../skills/axiom-ui", import.meta.url), new URL("../skills/axiom-ui", import.meta.url), { recursive: true });
