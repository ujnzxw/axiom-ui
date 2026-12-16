# Axiom UI

**Design from First Principles.**

Axiom UI is a framework-neutral design system. It combines one OKLCH token source, a CSS variable layer, native React and Vue components, machine-readable component metadata, design auditing and a local documentation studio. It provides the independent Axiom Default theme, the achromatic DeepWork Theme and a frozen Netfree compatibility theme.

## Start

```sh
pnpm install --frozen-lockfile
pnpm build
pnpm test
pnpm docs:dev
```

The docs site runs at `http://127.0.0.1:4180/`.

## Packages

| Package | Responsibility |
| --- | --- |
| `@ujnzxw/axiom-tokens` | OKLCH token source, structured DTCG color export, themes and generated CSS/JS |
| `@ujnzxw/axiom-css` | Reset, component classes, layout primitives and product themes |
| `@ujnzxw/axiom-icons` | Shared accessible icon definitions and native render helpers |
| `@ujnzxw/axiom-react` | Typed React components and generative UI renderer |
| `@ujnzxw/axiom-vue` | Typed Vue render-function components and generative UI renderer |
| `@ujnzxw/axiom-registry` | Component catalog, manifests and progressive lookup |
| `@ujnzxw/axiom-audit` | Token, accessibility and architecture rule engine |
| `@ujnzxw/axiom-json-render` | Restricted structured UI protocol and streaming reducer |
| `@ujnzxw/axiom-cli` | `audit`, `doctor`, `tokens`, `components`, `sync` |

Product adapters live in `themes/deepwork` and `themes/netfree`; they override semantic variables and never leak business logic into Axiom.

## Theme contract

- Theme selection is explicit: set `data-axiom-theme="default|deepwork|netfree"` on the host element. Axiom Default is not applied to the document root when CSS is loaded by a product.
- `@ujnzxw/axiom-css/reset.css` is scoped to `.ax-root`; it does not restyle host `body`, headings, controls or elements outside Axiom.
- `default` is the independent Axiom/Tone-informed theme for documentation and new products. `deepwork` uses dedicated Grayscale primitives with OKLCH Chroma `0`, pure neutral shadows and the restored `4 / 8 / 12 / 16px` radius hierarchy; only semantic feedback and the brand mark keep color. `netfree` freezes the real production baseline (`9cfbd3c`) and owns all original colors, typography, geometry, elevation, control sizes and compatibility tokens.
- Netfree is on a visual-compatibility track: do not apply Axiom components or theme variables to Netfree unless the result is pixel-preserving and explicitly validated. DeepWork refinement starts with the centered home, sidebar and Composer before expanding to other pages. See the [A/B/C refinement report](docs/reports/deepwork-visual-refinement.html).
