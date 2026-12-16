# Axiom UI Agent Guide

Read `skills/axiom-ui/SKILL.md` first. Load only the reference files needed for the task.

## Boundaries

- `packages/*` may depend on lower-level Axiom packages only; never import DeepWork or Netfree code.
- Visual values come from `packages/tokens/tokens.json` and compiled CSS variables.
- React and Vue own their runtime idioms. Shared class contracts, tokens, metadata and state names live in shared packages.
- Generated `dist` and `tokens.generated.css` files are build artifacts; change their sources.
- New public components need tests, accessibility names and a catalog entry.
- Product visual policy is asymmetric: **Netfree is visual-compatibility only** and must stay aligned with baseline `9cfbd3c`; **DeepWork uses the dedicated achromatic Grayscale theme** (OKLCH Chroma `0`) and restores its pre-Axiom quiet layout and soft geometry before expanding refinements; Axiom Default is the independent docs/new-product theme.
- Never let Axiom CSS reset, `:root` semantics, default theme values or global typography affect a host product. Themes are explicit via `data-axiom-theme`; resets are scoped to `.ax-root`.
- Do not apply a new Axiom component to Netfree merely to raise migration coverage. Visual preservation and existing user operation paths take priority over component reuse.

## Validation

Run `pnpm build && pnpm test && pnpm --filter @ujnzxw/axiom-docs build` after changes.
