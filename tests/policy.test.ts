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
  it("prevents imports from leaving the workspace or pointing into an application", () => {
    const offenders = [packagesDir, join(root, "apps/docs/src")].flatMap(sourceFiles).filter((file) =>
      [...readFileSync(file, "utf8").matchAll(/(?:from\s*|import\s*\(\s*|require\s*\(\s*)["']([^"']+)["']/g)].some(([, spec]) => {
        if (!spec) return false;
        if (/^(file:|link:|\/)/.test(spec)) return true;
        return spec.startsWith(".") && !resolve(file, "..", spec).startsWith(root + "/");
      })
    );
    expect(offenders).toEqual([]);
  });

  it("keeps every distributable package under the project MIT license", () => {
    for (const name of readdirSync(packagesDir)) {
      const manifest = JSON.parse(readFileSync(join(packagesDir, name, "package.json"), "utf8")) as { license?: string };
      expect(manifest.license, name).toBe("MIT");
    }
  });

  it("uses OKLCH primitives and exposes four complete semantic themes", () => {
    const tokens = JSON.parse(readFileSync(join(packagesDir, "tokens/tokens.json"), "utf8")) as { color: Record<string, Record<string, { $value: string }>> };
    const values = Object.values(tokens.color).flatMap((steps) => Object.values(steps).map((token) => token.$value));
    expect(values.every((value) => value.startsWith("oklch("))).toBe(true);
    const themes = JSON.parse(readFileSync(join(packagesDir, "tokens/themes.json"), "utf8")) as Record<string, { light: object; dark: object }>;
    expect(Object.keys(themes)).toEqual(["default", "monochrome", "sand", "slate"]);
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

  it("isolates neutral surfaces and preserves the achromatic geometry contract", () => {
    const tokens = JSON.parse(readFileSync(join(packagesDir, "tokens/tokens.json"), "utf8")) as { color: Record<string, Record<string, { $value: string }>> };
    for (const family of ["grayscale", "grayscale-dark"]) {
      const steps = Object.values(tokens.color[family] ?? {}).map((token) => token.$value);
      expect(steps.length, family).toBe(12);
      expect(steps.every((value) => /^oklch\([\d.]+ 0 0\)$/.test(value)), family).toBe(true);
    }
    const monochromeCss = readFileSync(join(packagesDir, "tokens/dist/themes/monochrome.css"), "utf8");
    expect(monochromeCss).not.toContain("var(--ax-color-brand-cobalt");
    expect(monochromeCss).not.toContain("var(--ax-color-accent-violet");
    expect(monochromeCss).not.toContain("var(--ax-color-neutral");
    expect(monochromeCss).toContain("var(--ax-color-grayscale-12)");
    expect(monochromeCss).toContain("var(--ax-color-grayscale-dark-12)");
    expect(monochromeCss).toContain("--ax-radius-xl: 16px;");
    expect(monochromeCss).toContain("--ax-shadow-xs: 0 1px 2px rgb(0 0 0 / 5%);");
  });

  it("anchors the default preset to the indigo, violet and apple-gray palette", () => {
    const themes = JSON.parse(readFileSync(join(packagesDir, "tokens/themes.json"), "utf8")) as Record<string, { palette: string; accent: string; light: Record<string, string>; dark: Record<string, string> }>;
    const tokens = JSON.parse(readFileSync(join(packagesDir, "tokens/tokens.json"), "utf8")) as { color: Record<string, Record<string, { $value: string }>> };
    expect(themes.default?.palette).toBe("indigo");
    expect(themes.default?.accent).toBe("ai-violet");
    expect(themes.default?.light["brand-solid"]).toBe("{color.indigo.9}");
    expect(themes.default?.light["brand-hover"]).toBe("{color.indigo.10}");
    expect(themes.default?.dark["brand-solid"]).toBe("{color.indigo-dark.11}");
    expect(themes.default?.light.canvas).toBe("{color.neutral.2}");
    expect(themes.default?.dark.canvas).toBe("{color.neutral-dark.2}");
    expect(themes.default?.light["text-muted"]).toBe("{color.neutral.10}");
    expect(themes.default?.light["brand-mark"]).toBe("#871c21");
    expect(themes.default?.light["accent-solid"]).toBe("#7c3aed");
    expect(themes.default?.light["chart-3"]).toBe("#7c3aed");
    expect(themes.default?.dark["chart-1"]).toBe("#9eb1ff");
    expect(Object.keys(tokens.color.indigo ?? {})).toHaveLength(12);
    expect(Object.keys(tokens.color["indigo-dark"] ?? {})).toHaveLength(12);
    expect(Object.keys(tokens.color.neutral ?? {})).toHaveLength(12);
  });

  it("exports every catalog entry from its declared framework package", async () => {
    const registry = await import(join(packagesDir, "registry/dist/index.js")) as { componentCatalog: Array<{ name: string; packageName: string; vuePackageName: string }> };
    const react = {
      "@ujnzxw/axiom-react": await import(join(packagesDir, "react/dist/index.js")) as Record<string, unknown>,
      "@ujnzxw/axiom-charts/react": await import(join(packagesDir, "charts/dist/react.js")) as Record<string, unknown>,
      "@ujnzxw/axiom-markdown/react": await import(join(packagesDir, "markdown/dist/react.js")) as Record<string, unknown>,
      "@ujnzxw/axiom-workbench/react": await import(join(packagesDir, "workbench/dist/react.js")) as Record<string, unknown>,
    } as const;
    const vue = {
      "@ujnzxw/axiom-vue": await import(join(packagesDir, "vue/dist/index.js")) as Record<string, unknown>,
      "@ujnzxw/axiom-charts/vue": await import(join(packagesDir, "charts/dist/vue.js")) as Record<string, unknown>,
      "@ujnzxw/axiom-markdown/vue": await import(join(packagesDir, "markdown/dist/vue.js")) as Record<string, unknown>,
      "@ujnzxw/axiom-workbench/vue": await import(join(packagesDir, "workbench/dist/vue.js")) as Record<string, unknown>,
    } as const;
    const missingReact = registry.componentCatalog.filter((item) => !(item.name in react[item.packageName as keyof typeof react])).map((item) => `${item.packageName}:${item.name}`);
    const missingVue = registry.componentCatalog.filter((item) => !(`Axiom${item.name}` in vue[item.vuePackageName as keyof typeof vue])).map((item) => `${item.vuePackageName}:${item.name}`);
    expect(missingReact).toEqual([]);
    expect(missingVue).toEqual([]);
  });
});
