# Axiom UI

**Design from First Principles.**

Axiom UI is a framework-neutral design system for DeepWork and Netfree. It combines one OKLCH token source, a CSS variable layer, native React and Vue components, machine-readable component metadata, design auditing and a local documentation studio.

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
