# Axiom UI Agent Guide

Read `skills/axiom-ui/SKILL.md` first and load only the references required by the current task.

## Boundaries

- `packages/*` may depend on lower-level Axiom packages or general-purpose libraries. They must remain independent of consuming applications.
- Token primitives and foundations originate in `packages/tokens/tokens.json`. Theme presets and semantic roles live in `packages/tokens/themes.json`.
- Generated `dist` files are build products. Change the source or build scripts.
- React and Vue keep their native programming models. Shared class contracts, token names, metadata and state names belong in framework-neutral packages.
- New public components need tests, accessible names and a catalog entry. Component maturity must reflect actual behavior and coverage.
- Package versions come from package metadata. Release scripts discover packages from the workspace and must not hard-code a name list.
- Keep application identity, business examples and private paths outside this repository. An optional external policy may supply package identifiers to the auditor.

## Theme contract

Use `createTheme` for consumer differences. Themes are explicit through `data-axiom-theme`. Color scheme uses `data-axiom-color-scheme` on the same boundary. Reset rules are scoped to `.ax-root`. A product may import a single generated theme stylesheet.

## Validation

Run the relevant gates after changes:

```sh
pnpm build
pnpm typecheck
pnpm lint
pnpm test
pnpm docs:build
pnpm format:check
pnpm pack:local
pnpm check:release
```

Validate UI changes in a real browser at desktop and narrow viewports. Check keyboard behavior, focus visibility, empty and error states and console output. Build success alone does not establish visual quality or component maturity.
