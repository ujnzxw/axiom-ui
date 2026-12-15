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
