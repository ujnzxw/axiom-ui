# Axiom UI

**Design from First Principles.**

Axiom UI is an independent, framework-neutral design system for web, desktop and AI-native products. One token source produces CSS variables, structured DTCG data and explicit multi-theme output, with OKLCH ramps for the default Indigo and neutral palettes. Native React and Vue components share the same token and accessibility contracts. The repository also includes machine-readable component manifests, an agent Skill, a design auditor, a constrained structured UI protocol and an interactive documentation studio.

The repository is self-contained. Install, build, test and documentation commands run without any external application repository or private package.

## Start

```sh
pnpm install --frozen-lockfile
pnpm build
pnpm test
pnpm docs:dev
```

The documentation studio runs at `http://127.0.0.1:4180/`.

## Packages

| Package | Responsibility |
| --- | --- |
| `@ujnzxw/axiom-tokens` | OKLCH primitives, semantic roles, theme presets, validation and `createTheme` |
| `@ujnzxw/axiom-css` | Scoped reset, component classes, AI primitives and layout utilities |
| `@ujnzxw/axiom-icons` | Shared accessible vector icon definitions |
| `@ujnzxw/axiom-react` | Typed React components and structured UI renderer |
| `@ujnzxw/axiom-vue` | Typed Vue render-function components and structured UI renderer |
| `@ujnzxw/axiom-charts` | Optional SVG charts, chart defaults and chart-only styles |
| `@ujnzxw/axiom-markdown` | Optional safe Markdown, streaming content and document readers |
| `@ujnzxw/axiom-workbench` | Optional workspace layouts, commands, notifications, knowledge and review components |
| `@ujnzxw/axiom-registry` | Searchable component manifests and progressive agent lookup |
| `@ujnzxw/axiom-audit` | Token, accessibility, safety and dependency boundary rules |
| `@ujnzxw/axiom-json-render` | Restricted UI document protocol, validation and streaming patches |
| `@ujnzxw/axiom-cli` | `audit`, `doctor`, `tokens`, `components` and `sync` commands |

React and Vue each expose `./headless` entries for caller-owned markup. The framework-neutral roots of the optional modules contain models, parsers, layout algorithms, command registries, filtering and diff helpers without bringing visual components into basic consumers.

## Theme contract

The package ships four complete semantic presets: `default`, `monochrome`, `sand` and `slate`. An application selects a theme with `data-axiom-theme` and a color scheme with `data-axiom-color-scheme` on a scoped element. Defaults never style the document root, and reset rules stay inside `.ax-root`.

Applications own their brand configuration. Pass only the differences to the public API:

```ts
import { createTheme, validateTheme } from "@ujnzxw/axiom-tokens";

const config = {
  name: "product",
  extends: "sand",
  density: "compact",
  light: { "brand-solid": "#8a4b18" },
  dark: { "brand-solid": "#e6a76a", "on-brand": "#1c1208" },
  variables: { "radius-md": "8px" },
};

if (validateTheme(config).valid) {
  const { css } = createTheme(config);
  // Ship css with the application or write it during the build.
}
```

The engine rejects unknown keys, dangling references, circular variables, invalid property values and values that could escape a declaration. Generated CSS contains only explicit theme selectors. See `packages/tokens/src/engine.js` and `packages/tokens/dist/theme.schema.json`.

Presets cover common composition needs. Brand colors, product-specific geometry and business semantics belong to the consuming application. A theme should contain differences from a preset instead of copying the full primitive table.

## Design studio

The local documentation site exposes:

- **Foundations** — semantic and primitive color, typography, spacing, radius, elevation and motion.
- **Components** — searchable catalog, interactive specimens, React and Vue examples, state and accessibility contracts.
- **AI Native and Generative UI** — runtime status, approvals, tool calls, context usage and constrained structured rendering.
- **Patterns** — eight patterns covering search, approval, setup, files, commands and shortcuts, notification triage, artifact review and resizable workspaces. Each pattern is a standalone TSX source file under apps/docs/src/examples/patterns with shared patterns.css; the live preview imports the same file and offers source/CSS copy controls.
- **Templates** — seventeen fictional page compositions covering the original eight plus collection, master-detail, detail, activity, editor, analytics, knowledge workspace, review workspace and notification inbox. Each template lives under apps/docs/src/examples/templates with shared templates.css; the docs app renders the extracted component and exposes its raw source for copying.
- **Theme Playground** — adjust a preset, brand color, radius, density, color scheme and motion; preview and export CSS or the theme configuration.

All template data is fictional. The docs application does not call a model or external service.

## Independence and governance

- Axiom packages depend only on lower-level Axiom packages and general-purpose libraries.
- Source and documentation assets describe generic behavior and do not contain application names, private business examples, machine paths or cross-repository imports.
- Consumer-specific identity rules may be supplied from outside the repository through audit configuration.
- Releases are local versioned tarballs with a generated checksum manifest. Package count is discovered from the workspace rather than hard-coded.
- Technical writing uses the established names in the code and public specifications. Changes should include tests and observable evidence.

## Documentation

Start with `docs/README.md` for the documentation map. Engineering boundaries are in `docs/architecture/architecture.md`, visual decisions in `docs/design/design-language.md`, and reproducible commands in `docs/delivery/runbook.md`.
