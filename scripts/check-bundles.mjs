/**
 * @file check-bundles.mjs
 * @author zhaoxiaowei
 * @date 2026/12/16
 * @responsibility Build isolated consumer entries to verify optional modules, tree shaking and shared CSS boundaries.
 */
import assert from "node:assert/strict";
import { mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { gzipSync } from "node:zlib";
import { createRequire } from "node:module";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const fixtureRoot = join(root, ".bundle-check");
const docsRequire = createRequire(join(root, "apps/docs/package.json"));
const { build } = await import(pathToFileURL(docsRequire.resolve("vite")).href);

const entries = {
  button: `import "@ujnzxw/axiom-css/styles.css";\nimport { Button } from "@ujnzxw/axiom-react";\nconsole.log(Button);\n`,
  charts: `import "@ujnzxw/axiom-charts/styles.css";\nimport * as charts from "@ujnzxw/axiom-charts/react";\nconsole.log(charts);\n`,
  sparkline: `import "@ujnzxw/axiom-charts/styles.css";\nimport { Sparkline } from "@ujnzxw/axiom-charts/react";\nconsole.log(Sparkline);\n`,
  markdown: `import "@ujnzxw/axiom-markdown/styles.css";\nimport { MarkdownViewer } from "@ujnzxw/axiom-markdown/react";\nconsole.log(MarkdownViewer);\n`,
  workbench: `import "@ujnzxw/axiom-workbench/styles.css";\nimport { DockLayout, NotificationCenter } from "@ujnzxw/axiom-workbench/react";\nconsole.log(DockLayout, NotificationCenter);\n`,
  grid: `import "@ujnzxw/axiom-css/styles.css";\nimport { DataGrid } from "@ujnzxw/axiom-react";\nconsole.log(DataGrid);\n`,
};

const aliases = {
  "@ujnzxw/axiom-react": join(root, "packages/react/dist/index.js"),
  "@ujnzxw/axiom-css/styles.css": join(root, "packages/css/dist/index.css"),
  "@ujnzxw/axiom-charts/styles.css": join(root, "packages/charts/dist/styles.css"),
  "@ujnzxw/axiom-charts/react": join(root, "packages/charts/dist/react.js"),
  "@ujnzxw/axiom-markdown/styles.css": join(root, "packages/markdown/dist/styles.css"),
  "@ujnzxw/axiom-markdown/react": join(root, "packages/markdown/dist/react.js"),
  "@ujnzxw/axiom-workbench/styles.css": join(root, "packages/workbench/dist/styles.css"),
  "@ujnzxw/axiom-workbench/react": join(root, "packages/workbench/dist/react.js"),
};

rmSync(fixtureRoot, { recursive: true, force: true });
mkdirSync(fixtureRoot, { recursive: true });
const report = {};
try {
  for (const [name, source] of Object.entries(entries)) {
    const fixture = join(fixtureRoot, name);
    mkdirSync(fixture, { recursive: true });
    const entry = join(fixture, "entry.js");
    writeFileSync(entry, source);
    await build({
      root: fixture,
      configFile: false,
      logLevel: "silent",
      resolve: { alias: aliases },
      build: {
        write: true,
        minify: true,
        outDir: join(fixture, "dist"),
        emptyOutDir: true,
        rollupOptions: {
          input: entry,
          external: [/^react(?:\/.*)?$/, /^react-dom(?:\/.*)?$/],
          output: { entryFileNames: "bundle.js", chunkFileNames: "[name].js", assetFileNames: "[name][extname]" },
        },
      },
    });
    const js = readFileSync(join(fixture, "dist/bundle.js"), "utf8");
    const cssFile = readdirSync(join(fixture, "dist")).find((file) => file.endsWith(".css"));
    const css = cssFile ? readFileSync(join(fixture, "dist", cssFile), "utf8") : "";
    report[name] = { js: Buffer.byteLength(js), gzip: gzipSync(js).length, css: Buffer.byteLength(css), cssGzip: gzipSync(css).length, jsText: js };
  }
} finally {
  rmSync(fixtureRoot, { recursive: true, force: true });
}

const button = report.button;
console.log("Consumer bundle measurements:");
for (const [name, size] of Object.entries(report)) console.log(`  ${name.padEnd(10)} JS ${String(size.js).padStart(7)} B (${String(size.gzip).padStart(6)} B gzip)  CSS ${String(size.css).padStart(7)} B`);
assert.ok(button.js < report.workbench.js && button.js < report.grid.js, "basic Button must stay smaller than workbench and data-grid entries");
assert.equal(/LineChart|DockLayout|MarkdownViewer|DataGrid/.test(button.jsText), false, "basic Button bundle must not retain optional modules");
assert.equal(report.sparkline.jsText.includes("LineChart"), false, "Sparkline entry must not retain the unused LineChart component");
assert.ok(report.sparkline.gzip < report.charts.gzip, "named chart imports must tree-shake untouched chart components");

console.log("Consumer bundle boundaries passed.");
