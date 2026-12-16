/**
 * @file check-isolation.mjs
 * @author zhaoxiaowei
 * @date 2026/12/16
 * @responsibility 通过外部治理配置检查宿主标识、跨仓路径与未声明的耦合，不在核心仓库内置产品词表。
 */
import { execFileSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { dirname, extname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const args = process.argv.slice(2);
const policyIndex = args.indexOf("--policy");
const policyPath = policyIndex >= 0 ? args[policyIndex + 1] : process.env.AXIOM_ISOLATION_POLICY;
if (policyIndex >= 0 && !policyPath) throw new Error("Specify a policy file after --policy");

/** 词表由使用方提供；缺省只检查通用的绝对路径与本地协议。 */
function rulesFrom(path) {
  if (!path) return { terms: [], patterns: [] };
  const parsed = JSON.parse(readFileSync(resolve(path), "utf8"));
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) throw new Error("Policy must be an object");
  const terms = parsed.forbiddenTerms ?? [];
  const patterns = parsed.forbiddenPatterns ?? [];
  if (!Array.isArray(terms) || !terms.every((item) => typeof item === "string" && item.trim())) throw new Error("forbiddenTerms must contain non-empty strings");
  if (!Array.isArray(patterns)) throw new Error("forbiddenPatterns must be an array");
  return {
    terms: terms.map((value) => ({
      label: value,
      expression: new RegExp("(?:^|[^\\p{L}\\p{N}])" + value.replace(/[.*+?^{}$()|[\]\\]/g, "\\$&") + "(?=$|[^\\p{L}\\p{N}])", "iu"),
    })),
    patterns: patterns.map((item) => {
      if (!item || typeof item.label !== "string" || typeof item.pattern !== "string") throw new Error("Each pattern needs label and pattern");
      return { label: item.label, expression: new RegExp(item.pattern, item.flags ?? "gu") };
    }),
  };
}

const external = rulesFrom(policyPath);
const generic = [
  { label: "machine absolute path", expression: /(?<![A-Za-z0-9])(?:\/Users\/[^/\s]+|\/home\/[^/\s]+|[A-Za-z]:[\\/])[^\n"']*/gu },
  { label: "local protocol in source", expression: /(?:from\s*|import\s*\(|require\s*\()\s*["'](?:file:|link:)[^"']+["']/gu },
  { label: "consumer variables outside theme configuration", expression: /--(?:ui|app|host|product)-[a-z0-9-]+\s*:/gu },
];
const ignoredExtensions = new Set([".png", ".jpg", ".jpeg", ".webp", ".gif", ".ico", ".woff", ".woff2", ".ttf", ".tgz", ".zip", ".pdf", ".map"]);
const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const generated = new Set(["node_modules", "dist", "coverage", "releases", ".git", ".vite", "playwright-report", "test-results"]);
/** 发布归档没有版本库元数据时仍能审计，跳过依赖与构建产物目录。 */
function sourceFiles(directory) {
  return readdirSync(directory).flatMap((name) => {
    if (generated.has(name)) return [];
    const path = join(directory, name);
    return statSync(path).isDirectory() ? sourceFiles(path) : [relative(root, path)];
  });
}
let files;
try {
  files = execFileSync("git", ["ls-files", "-z", "--cached", "--others", "--exclude-standard"], { cwd: root, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).split("\0").filter((file) => file && existsSync(join(root, file)));
} catch {
  files = sourceFiles(root);
}
const findings = [];
for (const file of [...new Set(files)]) {
  if (ignoredExtensions.has(extname(file).toLowerCase()) || /^(?:node_modules|dist|coverage|releases|apps\/docs\/dist)\//.test(file)) continue;
  if (file === "scripts/check-isolation.mjs") continue;
  const text = readFileSync(file, "utf8");
  text.split(/\r?\n/).forEach((line, index) => {
    for (const rule of [...external.terms, ...external.patterns, ...generic]) {
      rule.expression.lastIndex = 0;
      if (rule.expression.test(line)) findings.push(file + ":" + (index + 1) + ": forbidden " + rule.label + ": " + line.trim().slice(0, 140));
    }
  });
}
if (findings.length) {
  console.error(findings.join("\n"));
  console.error("Isolation audit failed with " + findings.length + " finding(s).");
  process.exit(1);
}
console.log("Isolation audit passed for " + new Set(files).size + " repository files" + (policyPath ? " with external policy " + resolve(policyPath) : " (generic rules only)") + ".");
