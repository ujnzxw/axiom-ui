# Axiom UI Agent Guide

Read `skills/axiom-ui/SKILL.md` first. Load only the reference files needed for the task.

## Boundaries

- `packages/*` may depend on lower-level Axiom packages only; never import DeepWork or Netfree code.
- Visual values come from `packages/tokens/tokens.json` and compiled CSS variables.
- React and Vue own their runtime idioms. Shared class contracts, tokens, metadata and state names live in shared packages.
- Generated `dist` and `tokens.generated.css` files are build artifacts; change their sources.
- New public components need tests, accessibility names and a catalog entry.

## Validation

Run `pnpm build && pnpm test && pnpm --filter @ujnzxw/axiom-docs build` after changes.
