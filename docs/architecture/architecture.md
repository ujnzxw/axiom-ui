# Architecture

## Positioning

Axiom UI supplies primitives, semantic roles, component behavior, accessibility contracts and machine-readable metadata. A consuming application supplies branding, domain semantics, page composition and product-specific workflows.

```
Application themes and pages
              |
              v
       React / Vue components
              |
              v
      CSS classes + manifest
              |
              v
  Token source + theme engine
              |
              v
  OKLCH primitives, DTCG, CSS
```

Dependencies point downward. Packages never import application code.

## Token and theme pipeline

`packages/tokens/tokens.json` stores primitive color ramps and foundation values. `themes.json` maps semantic roles for each preset and scheme. `src/engine.js` validates a difference-based configuration and emits scoped light and dark declarations. The build generates:

- `dist/tokens.css` with all preset stylesheets;
- `dist/themes/<name>.css` for single-theme consumption;
- `dist/data.js` and `dist/index.js` for runtime theme generation;
- `dist/tokens.dtcg.json` and `dist/theme.schema.json` for tools;
- metadata consumed by the CLI, registry and docs.

Expanded token domains include opacity, focus geometry, component measures, layout widths, breakpoints, spacing, radius, elevation, motion, typography, z-index and density. Aliases must describe distinct roles or shared semantics. Density changes scale spacing and control sizes through generated variables.

## Package boundaries

| Package | Responsibility |
| --- | --- |
| tokens | Primitive source, presets, validation, theme compiler and CSS generation |
| css | Scoped reset, shared component rules, AI primitives and utilities |
| icons | Safe icon vocabulary and render helpers |
| react | Native typed React components and structured renderer |
| vue | Native render-function Vue components and structured renderer |
| registry | Searchable manifests, categories, states, accessibility and anti-patterns |
| audit | Static rules for tokens, accessibility, unsafe rendering and dependency boundaries |
| json-render | Restricted document protocol, validation, actions and streaming patches |
| cli | Query, audit, sync and diagnostic commands |
| charts | Optional framework-neutral chart geometry plus React/Vue SVG and chart styles |
| markdown | Optional safe Markdown parser, readers, code, math text and streaming projections |
| workbench | Optional layout, command, notification, knowledge and review models plus React/Vue views |

The optional packages are not re-exported from the core React or Vue entries. A Button consumer therefore does not include chart, Markdown or workbench code. Their framework-neutral roots contain deterministic models and helpers. Persistence, command execution, notification transport, storage adapters, file access and approval decisions stay with the consumer.

## Composition layers

- **Behavior and models.** Optional package roots expose scales, chart geometry, safe Markdown parsing, layout normalization, command registries, notification grouping, trace filtering and line diff. Core controls preserve native form and dialog behavior.
- **Primitives.** `@ujnzxw/axiom-react/headless` and `@ujnzxw/axiom-vue/headless` render native controls and overlays without Axiom visual classes by default. The styled entries accept explicit unstyled composition options where callers need to retain the original visual component contract.
- **Styled components.** Public React and Vue entries supply the Axiom visual language and typed state contracts. Consumers may stop at any layer.

Chart design Tokens hold shared geometry, axis and legend defaults. Individual charts pass data, units, domains and scales as configuration. Business dates, labels and annotations never become global design Tokens.

## Framework parity

React and Vue keep native primitives and events. Both receive equivalent accessibility semantics for tabs, dialogs, progress, inputs, badges and runtime states. Behavior tests cover keyboard handling and actual attributes. Registry entries declare their React and Vue package paths, so optional capabilities are verified in their own packages instead of being required from a basic entry.

## Icon vocabulary

`@ujnzxw/axiom-icons` is the single source for the shared icon geometry. The 127-name contract normalizes Lucide 1.81 geometry to trusted paths and circles, retains the legacy 14×20 handset where a product baseline requires it, and checks in the Lucide ISC/MIT notices. React, Vue and static SVG rendering read the same definitions. Consumer products keep their existing closed name unions as adapters; brand artwork stays outside Axiom.

## Structured rendering

Structured UI accepts a bounded document and renders it through a closed component map. Validation enforces component and prop allowlists, node and depth budgets, unique IDs, safe state paths, safe links and explicit action references. Actions are dispatched only when registered by the host. Input updates produce new state objects without mutating the caller's state. Invalid patches fail without changing the source document.

## Audit model

The auditor reports source location, severity, evidence and a suggested correction. Token and accessibility checks are generic. Absolute imports, local file links and optional caller-supplied forbidden packages protect package boundaries without embedding consumer identities into the repository. Baselines are versioned technical debt with an exit condition.

## Packaging and verification

Local tarballs are built from workspace package metadata. The checksum manifest and release verifier discover packages dynamically. Independently installing the tarballs in a temporary consumer verifies the packages do not rely on the monorepo. Real browser verification covers routes, viewports, console output and key interactions. Evidence records the environment and commands used.

`pnpm check:bundles` builds six isolated consumers for Button, charts, Sparkline, Markdown, workbench and DataGrid. It asserts that the Button bundle retains no optional module symbols and that a named chart import is smaller than the full chart entry. Measurements are build evidence, not a promise of one universal byte target.
