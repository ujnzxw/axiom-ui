/**
 * @file index.ts
 * @author zhaoxiaowei
 * @date 2026/12/15
 * @responsibility Expose programmatic command handlers for the Axiom UI CLI.
 */
import { createHash } from "node:crypto";
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, realpathSync, statSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { auditPaths, formatFinding, parseBaseline } from "@ujnzxw/axiom-audit";
import { catalogStats, componentCatalog, searchComponents, type ComponentCategory } from "@ujnzxw/axiom-registry";
import { themeMetadata, tokenSchemaVersion } from "@ujnzxw/axiom-tokens";

export interface CommandResult { code: number; stdout: string; stderr?: string; }
function hashTree(directory: string): string {
  const hash = createHash("sha256");
  const visit = (path: string, prefix: string) => {
    for (const name of readdirSync(path).sort()) {
      const file = join(path, name); const relative = `${prefix}${name}`;
      if (statSync(file).isDirectory()) visit(file, `${relative}/`);
      else hash.update(relative).update("\0").update(readFileSync(file)).update("\0");
    }
  };
  visit(directory, "");
  return hash.digest("hex");
}
function parseFlags(args: string[]): { positional: string[]; flags: Map<string, string | true> } { const positional: string[] = []; const flags = new Map<string, string | true>(); for (let i = 0; i < args.length; i += 1) { const arg = args[i]!; if (arg.startsWith("--")) { const [key, inline] = arg.slice(2).split("=", 2); if (inline !== undefined) flags.set(key!, inline); else if (args[i + 1] && !args[i + 1]!.startsWith("--")) { flags.set(key!, args[i + 1]!); i += 1; } else flags.set(key!, true); } else positional.push(arg); } return { positional, flags }; }
const registryRoot = realpathSync(resolve(dirname(fileURLToPath(import.meta.resolve("@ujnzxw/axiom-registry"))), ".."));

export function runCli(argv: string[]): CommandResult {
  const [command = "help", ...rest] = argv; const { positional, flags } = parseFlags(rest);
  try {
    if (command === "audit") { const targets = positional.length ? positional : ["src"]; const baseline = typeof flags.get("baseline") === "string" ? parseBaseline(resolve(flags.get("baseline") as string)).findings : []; const ignore = typeof flags.get("ignore") === "string" ? (flags.get("ignore") as string).split(",") : []; const prefix = typeof flags.get("token-prefix") === "string" ? flags.get("token-prefix") as string : "--ax"; const deprecated = typeof flags.get("deprecated") === "string" ? (flags.get("deprecated") as string).split(",") : []; const report = auditPaths(targets, { baseline, ignore, tokenPrefix: prefix, extraDeprecated: deprecated }); if (flags.has("json")) return { code: report.counts.error ? 1 : 0, stdout: JSON.stringify(report, null, 2) }; const lines = report.findings.map(formatFinding); lines.push(`Scanned ${report.scannedFiles} files: ${report.counts.error} error, ${report.counts.warning} warning, ${report.counts.suggestion} suggestion.`); return { code: report.counts.error ? 1 : 0, stdout: lines.join("\n") }; }
    if (command === "doctor") { const checks = [["Node >= 22", Number(process.versions.node.split(".")[0]) >= 22], ["Token schema", tokenSchemaVersion === "1.0"], ["Themes", themeMetadata.themes.length >= 3], ["Component catalog", catalogStats.total >= 60], ["Axiom audit engine", typeof auditPaths === "function"]] as const; const passed = checks.every(([, ok]) => ok); return { code: passed ? 0 : 1, stdout: checks.map(([name, ok]) => `${ok ? "PASS" : "FAIL"} ${name}`).join("\n") }; }
    if (command === "tokens") { if (flags.has("json")) return { code: 0, stdout: JSON.stringify(themeMetadata, null, 2) }; return { code: 0, stdout: [`Axiom tokens ${themeMetadata.version} · schema ${tokenSchemaVersion}`, `Themes: ${themeMetadata.themes.join(", ")}`, `Semantic roles: ${themeMetadata.semantic.length}`, `Color families: ${themeMetadata.colorFamilies.length}`].join("\n") }; }
    if (command === "components") { const query = positional.join(" "); const category = typeof flags.get("category") === "string" ? flags.get("category") as ComponentCategory : undefined; const items = searchComponents(query, category); if (flags.has("json")) return { code: 0, stdout: JSON.stringify(items, null, 2) }; return { code: 0, stdout: items.length ? items.map((item) => `${item.name.padEnd(22)} ${item.category.padEnd(10)} ${item.summary}`).join("\n") : "No matching components." }; }
    if (command === "sync") { const to = typeof flags.get("to") === "string" ? resolve(flags.get("to") as string) : undefined; if (!to) return { code: 2, stdout: "", stderr: "Usage: axiom-ui sync --to <project>" }; const destination = join(to, ".axiom"); const catalogSource = join(registryRoot, "catalog.json"); mkdirSync(destination, { recursive: true }); cpSync(catalogSource, join(destination, "catalog.json")); const skillSource = join(registryRoot, "skills", "axiom-ui"); if (!existsSync(skillSource)) throw new Error("Axiom skill payload is missing; rebuild @ujnzxw/axiom-registry."); cpSync(skillSource, join(destination, "skills", "axiom-ui"), { recursive: true }); const digest = (path: string) => createHash("sha256").update(readFileSync(path)).digest("hex"); const manifest = { version: themeMetadata.version, schemaVersion: tokenSchemaVersion, catalogSha256: digest(join(destination, "catalog.json")), skillSha256: hashTree(join(destination, "skills", "axiom-ui")), components: componentCatalog.length, generatedAt: new Date().toISOString() }; writeFileSync(join(destination, "manifest.json"), JSON.stringify(manifest, null, 2) + "\n"); return { code: 0, stdout: `Synced Axiom ${manifest.version} (${manifest.components} components) to ${destination}` }; }
    return { code: 0, stdout: "axiom-ui <command>\n\nCommands:\n  audit [paths] [--json] [--baseline file] [--token-prefix --ax]\n  doctor\n  tokens [--json]\n  components [query] [--category ai] [--json]\n  sync --to <project>" };
  } catch (error) { return { code: 2, stdout: "", stderr: error instanceof Error ? error.message : String(error) }; }
}
