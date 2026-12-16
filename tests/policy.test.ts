/**
 * @file policy.test.ts
 * @author zhaoxiaowei
 * @date 2026/12/15
 * @responsibility Verify package boundaries, token provenance and two-framework catalog parity.
 */
import { describe, expect, it } from "vitest";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, resolve } from "node:path";

const root = resolve(import.meta.dirname, "..");
const packagesDir = join(root, "packages");

function sourceFiles(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (name === "node_modules" || name === "dist") return [];
    return statSync(path).isDirectory() ? sourceFiles(path) : /\.(?:ts|tsx|mjs|css)$/.test(name) ? [path] : [];
  });
}

describe("Axiom repository policy", () => {
  it("has no reverse dependency from Axiom packages into either product", () => {
    const offenders = [packagesDir, join(root, "apps/docs/src")].flatMap(sourceFiles).filter((file) => /from\s+["'][^"']*(?:deepwork|netfree)/i.test(readFileSync(file, "utf8")) || /@deepwork\/|@netfree\//.test(readFileSync(file, "utf8")));
    expect(offenders).toEqual([]);
  });

  it("keeps every distributable package under the project MIT license", () => {
    for (const name of readdirSync(packagesDir)) {
      const manifest = JSON.parse(readFileSync(join(packagesDir, name, "package.json"), "utf8")) as { license?: string };
      expect(manifest.license, name).toBe("MIT");
    }
  });

  it("uses OKLCH primitives and exposes three complete semantic themes", () => {
    const tokens = JSON.parse(readFileSync(join(packagesDir, "tokens/tokens.json"), "utf8")) as { color: Record<string, Record<string, { $value: string }>> };
    const values = Object.values(tokens.color).flatMap((steps) => Object.values(steps).map((token) => token.$value));
    expect(values.every((value) => value.startsWith("oklch("))).toBe(true);
    const themes = JSON.parse(readFileSync(join(packagesDir, "tokens/themes.json"), "utf8")) as Record<string, { light: object; dark: object }>;
    expect(Object.keys(themes)).toEqual(["default", "deepwork", "netfree"]);
    expect(Object.values(themes).every((theme) => Object.keys(theme.light).length >= 30 && Object.keys(theme.dark).length === Object.keys(theme.light).length)).toBe(true);
  });

  it("keeps Axiom Default opt-in and product themes scoped away from the host document", () => {
    const tokensCss = readFileSync(join(packagesDir, "tokens/dist/tokens.css"), "utf8");
    const resetCss = readFileSync(join(packagesDir, "css/src/reset.css"), "utf8");
    expect(tokensCss).toContain('[data-axiom-theme="default"] {');
    expect(tokensCss).not.toContain(':root, [data-axiom-theme="default"]');
    expect(tokensCss).not.toContain(":root[data-axiom-color-scheme=\"dark\"]");
    expect(resetCss).toContain(".ax-root *,");
    expect(resetCss).toContain("box-sizing: border-box;");
    expect(resetCss).not.toMatch(/(^|\n)body\s*\{/);
    expect(resetCss).not.toMatch(/(^|\n)\*,\s*\*::before/);
  });

  it("freezes Netfree visual compatibility and gives DeepWork an achromatic grayscale theme", () => {
    const themes = JSON.parse(readFileSync(join(packagesDir, "tokens/themes.json"), "utf8")) as Record<string, { light: Record<string, string>; dark: Record<string, string>; foundations?: Record<string, string>; compatibility?: { light: Record<string, string>; dark: Record<string, string> }; source?: { baselineCommit: string } }>;
    const tokens = JSON.parse(readFileSync(join(packagesDir, "tokens/tokens.json"), "utf8")) as { color: Record<string, Record<string, { $value: string }>> };
    expect(themes.netfree?.source?.baselineCommit).toBe("9cfbd3cabfed33f41adee6627a3e358cdb8e5ece");
    expect(themes.netfree?.light.canvas).toBe("#f5f5f7");
    expect(themes.netfree?.light["brand-solid"]).toBe("#3e63dd");
    expect(themes.netfree?.light["accent-solid"]).toBe("#7c3aed");
    expect(themes.netfree?.compatibility?.light["--ax-netfree-brand-red"]).toBe("#871c21");
    expect(themes.netfree?.compatibility?.light["--ax-netfree-primary-1"]).toBe("#fdfdfe");
    expect(themes.netfree?.dark.canvas).toBe("#0f172a");
    expect(themes.netfree?.foundations?.["--ax-font-size"]).toBe("14px");
    expect(Object.keys(themes.netfree?.compatibility?.light ?? {}).length).toBeGreaterThanOrEqual(150);
    for (const family of ["grayscale", "grayscale-dark"]) {
      const steps = Object.values(tokens.color[family] ?? {}).map((token) => token.$value);
      expect(steps.length, family).toBe(12);
      expect(steps.every((value) => /^oklch\([\d.]+ 0 0\)$/.test(value)), family).toBe(true);
    }
    const deepworkCss = readFileSync(join(packagesDir, "tokens/dist/themes/deepwork.css"), "utf8");
    expect(deepworkCss).not.toContain("brand-cobalt");
    expect(deepworkCss).not.toContain("accent-violet");
    expect(deepworkCss).not.toContain("var(--ax-color-neutral");
    expect(deepworkCss).toContain("var(--ax-color-grayscale-12)");
    expect(deepworkCss).toContain("var(--ax-color-grayscale-dark-12)");
    expect(deepworkCss).toContain("--ax-radius-xl: 16px;");
    expect(deepworkCss).toContain("--ax-shadow-xs: 0 1px 2px rgb(0 0 0 / 5%);");
  });

  it("exports every catalog entry from both native framework packages", async () => {
    const registry = await import(join(packagesDir, "registry/dist/index.js")) as { componentCatalog: Array<{ name: string }> };
    const react = await import(join(packagesDir, "react/dist/index.js")) as Record<string, unknown>;
    const vue = await import(join(packagesDir, "vue/dist/index.js")) as Record<string, unknown>;
    const missingReact = registry.componentCatalog.filter((item) => !(item.name in react)).map((item) => item.name);
    const missingVue = registry.componentCatalog.filter((item) => !(`Axiom${item.name}` in vue)).map((item) => item.name);
    expect(missingReact).toEqual([]);
    expect(missingVue).toEqual([]);
  });
});
