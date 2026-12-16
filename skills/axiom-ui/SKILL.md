---
name: axiom-ui
description: Use Axiom UI tokens, components and audit rules when building or reviewing DeepWork, Netfree or Axiom documentation interfaces.
license: MIT
compatibility: Codex, DeepSeek Harness, Gemini and other instruction-following coding agents
metadata:
  version: 0.1.0
  schema: 1.0
---

# Axiom UI

Design from first principles: prefer hierarchy, spacing and clear state over decoration. The repository contract is the installed Axiom version; do not copy rules from a different version.

## Progressive loading

1. Read the product theme in `.axiom/manifest.json` or `data-axiom-theme`.
2. Run `axiom-ui components <need>` or read `.axiom/catalog.json` only for the components in scope.
3. For tokens, read `references/tokens.md`; for layout and visual decisions, read `references/design.md`.
4. Before finishing, read `references/review.md` and run `axiom-ui audit <changed paths>`.
5. For old UI work, read `references/migration.md`.

## Non-negotiable rules

- Use semantic `--ax-*` variables or Axiom component classes. Put new raw values in `tokens.json`, not page CSS.
- Use React components from `@ujnzxw/axiom-react` and Vue render-function components from `@ujnzxw/axiom-vue`; share tokens and CSS, keep framework events native.
- Every icon-only action needs `label` or `aria-label`. A tooltip supplements, never replaces, the name.
- Use one primary action per region. Secondary actions stay quiet; danger is explicit.
- Critical errors, approvals and recovery never rely on auto-dismissing toasts. Empty, loading, error, disabled and long-content states are part of the design.
- AI components only project runtime events. Do not invent steps, completion, citations, token counts or hidden reasoning. Never drive execution feedback with a timer.
- Text and markdown are rendered as text or structured nodes. Never pass untrusted model output to `innerHTML`, `v-html` or executable actions.
- Respect `prefers-reduced-motion`, keyboard focus and 44px mobile touch targets.
- Product themes choose semantic palettes. Business logic, credentials and Electron APIs stay outside Axiom.
- **Product visual policy is asymmetric.** Netfree is a production visual-compatibility surface: preserve its baseline layout, Indigo/AI Violet/Apple-gray palette, components and interaction paths; do not introduce a new visual language without explicit owner approval. DeepWork uses the dedicated achromatic Grayscale theme (OKLCH Chroma `0`), quiet centered home, soft radii/pure-neutral shadows and restrained Composer states; do not add promotional or decorative elements. Axiom Default is only for docs, new products and general showcases.
- Axiom CSS must never style a host product through unscoped resets, `:root` theme defaults or global typography. Theme variables are opt-in through `data-axiom-theme`; `.ax-root` scopes the reset.
- Before changing a product theme, read `references/design.md` and `references/migration.md`. For Netfree, visual restoration outranks component migration rate.

## Fast workflow

```sh
axiom-ui doctor
axiom-ui components "approval" --category ai
axiom-ui tokens
axiom-ui audit src --baseline .axiom/audit-baseline.json
axiom-ui sync --to ../your-app
```

When a safe rule has an unambiguous replacement, fix it. For ambiguous layout or product behavior, report the source location and explain the tradeoff instead of suppressing the finding.
